package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.model.*
import com.example.meditrust.utils.MockAIEngine
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.*

class HealthViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SharedPreferencesManager(application)
    private val firestore = FirebaseFirestore.getInstance()
    private val auth = FirebaseAuth.getInstance()

    private val _assessmentData = MutableStateFlow<AssessmentData?>(null)
    val assessmentData: StateFlow<AssessmentData?> = _assessmentData.asStateFlow()

    private val _predictionResults = MutableStateFlow<PredictionResults?>(null)
    val predictionResults: StateFlow<PredictionResults?> = _predictionResults.asStateFlow()

    private val _predictionHistory = MutableStateFlow<List<PredictionResults>>(emptyList())
    val predictionHistory: StateFlow<List<PredictionResults>> = _predictionHistory.asStateFlow()

    private val _isGeneratingPrediction = MutableStateFlow(false)
    val isGeneratingPrediction: StateFlow<Boolean> = _isGeneratingPrediction.asStateFlow()

    private val _cloudSyncStatus = MutableStateFlow("idle")
    val cloudSyncStatus: StateFlow<String> = _cloudSyncStatus.asStateFlow()

    private val _notifications = MutableStateFlow<List<NotificationItem>>(emptyList())
    val notifications: StateFlow<List<NotificationItem>> = _notifications.asStateFlow()

    private val _reminders = MutableStateFlow<List<ReminderItem>>(emptyList())
    val reminders: StateFlow<List<ReminderItem>> = _reminders.asStateFlow()

    private val _feedbacks = MutableStateFlow<List<FeedbackItem>>(emptyList())
    val feedbacks: StateFlow<List<FeedbackItem>> = _feedbacks.asStateFlow()

    private var userAssessmentsListener: ListenerRegistration? = null
    private var rootAssessmentsListener: ListenerRegistration? = null
    private val subDocsCache = linkedMapOf<String, DocumentSnapshot>()
    private val rootDocsCache = linkedMapOf<String, DocumentSnapshot>()
    private var didAttemptLocalMigrationForUid: String? = null

    init {
        loadUserData()
    }

    private fun parseFactors(raw: Any?): List<ContributingFactor> {
        if (raw !is List<*>) return emptyList()
        return raw.mapNotNull { item ->
            if (item is Map<*, *>) {
                ContributingFactor(
                    name = item["name"] as? String ?: "",
                    weight = (item["weight"] as? Number)?.toInt() ?: 0,
                    color = item["color"] as? String ?: "#000000",
                    description = item["description"] as? String ?: ""
                )
            } else null
        }
    }

    private fun mapRisk(riskMap: Map<*, *>?, defaultConf: Int): RiskPrediction {
        return RiskPrediction(
            riskPercentage = (riskMap?.get("riskPercentage") as? Number)?.toInt() ?: 15,
            riskLevel = riskMap?.get("riskLevel") as? String ?: "Low",
            confidenceScore = (riskMap?.get("confidenceScore") as? Number)?.toInt() ?: defaultConf,
            primaryInsight = riskMap?.get("primaryInsight") as? String ?: "",
            contributingFactors = parseFactors(riskMap?.get("contributingFactors")),
            recommendation = riskMap?.get("recommendation") as? String ?: ""
        )
    }

    private fun riskToMap(r: RiskPrediction) = hashMapOf(
        "riskPercentage" to r.riskPercentage,
        "riskLevel" to r.riskLevel,
        "confidenceScore" to r.confidenceScore,
        "primaryInsight" to r.primaryInsight,
        "recommendation" to r.recommendation,
        "contributingFactors" to r.contributingFactors.map { f ->
            hashMapOf("name" to f.name, "weight" to f.weight, "color" to f.color, "description" to f.description)
        }
    )

    private fun buildAssessmentFirestorePayload(
        recordId: String,
        uid: String,
        email: String,
        nowIso: String,
        data: AssessmentData,
        results: PredictionResults
    ): HashMap<String, Any> {
        val predMap = hashMapOf<String, Any>(
            "dateGenerated" to results.dateGenerated,
            "diabetes" to riskToMap(results.diabetes),
            "hypertension" to riskToMap(results.hypertension),
            "heartDisease" to riskToMap(results.heartDisease)
        )
        results.stroke?.let { predMap["stroke"] = riskToMap(it) }
        results.kidneyDisease?.let { predMap["kidneyDisease"] = riskToMap(it) }
        results.respiratory?.let { predMap["respiratory"] = riskToMap(it) }

        return hashMapOf(
            "id" to recordId,
            "userId" to uid,
            "userEmail" to email,
            "createdAt" to nowIso,
            "dateFormatted" to results.dateGenerated,
            "assessmentData" to hashMapOf(
                "age" to data.age,
                "gender" to data.gender,
                "height" to data.height,
                "weight" to data.weight,
                "bloodPressure" to data.bloodPressure,
                "bloodSugar" to data.bloodSugar,
                "heartRate" to data.heartRate,
                "smokingStatus" to data.smokingStatus,
                "exerciseFrequency" to data.exerciseFrequency,
                "symptoms" to data.symptoms
            ),
            "predictionResults" to predMap
        )
    }

    private fun persistSubcollections(
        uid: String,
        email: String,
        recordId: String,
        nowIso: String,
        data: AssessmentData,
        results: PredictionResults
    ) {
        val assessmentMap = buildAssessmentFirestorePayload(recordId, uid, email, nowIso, data, results)
        val predDocMap = HashMap<String, Any>(assessmentMap["predictionResults"] as Map<String, Any>).apply {
            put("id", recordId)
            put("assessmentId", recordId)
            put("userId", uid)
            put("createdAt", nowIso)
        }
        val reportDocMap = hashMapOf<String, Any>(
            "reportId" to recordId,
            "assessmentId" to recordId,
            "userId" to uid,
            "createdAt" to nowIso,
            "dateFormatted" to results.dateGenerated,
            "diabetesRisk" to results.diabetes.riskPercentage,
            "hypertensionRisk" to results.hypertension.riskPercentage,
            "heartDiseaseRisk" to results.heartDisease.riskPercentage,
            "platform" to "android"
        )

        firestore.collection("assessments").document(recordId).set(assessmentMap, SetOptions.merge())
        firestore.collection("users").document(uid)
            .collection("assessments").document(recordId).set(assessmentMap, SetOptions.merge())
        firestore.collection("users").document(uid)
            .collection("predictions").document(recordId).set(predDocMap, SetOptions.merge())
        firestore.collection("users").document(uid)
            .collection("reports").document(recordId).set(reportDocMap, SetOptions.merge())
    }

    private fun processMergedCloudDocuments(uid: String, email: String) {
        val mergedById = linkedMapOf<String, DocumentSnapshot>()
        subDocsCache.forEach { (id, doc) -> mergedById[id] = doc }
        rootDocsCache.forEach { (id, doc) -> if (!mergedById.containsKey(id)) mergedById[id] = doc }

        val sortedDocs = mergedById.values.sortedByDescending { doc ->
            doc.getString("createdAt") ?: ""
        }

        if (sortedDocs.isEmpty() && didAttemptLocalMigrationForUid != uid) {
            didAttemptLocalMigrationForUid = uid
            val localAssess = db.getAssessmentData()
            val localPred = db.getPredictionResults()
            if (localAssess != null && localPred != null) {
                val deterministicId = "assessment_${uid}_migrated_${localAssess.hashCode().toUInt()}"
                val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                    timeZone = TimeZone.getTimeZone("UTC")
                }.format(Date())
                persistSubcollections(uid, email, deterministicId, nowIso, localAssess, localPred)
            }
            return
        }

        val cloudHistory = mutableListOf<PredictionResults>()
        var latestAssessment: AssessmentData? = null
        var latestPrediction: PredictionResults? = null

        for (doc in sortedDocs) {
            val predMap = doc.get("predictionResults") as? Map<*, *>
            val assessMap = doc.get("assessmentData") as? Map<*, *>

            if (predMap != null) {
                val date = predMap["dateGenerated"] as? String ?: (doc.getString("dateFormatted") ?: "")
                val predResult = PredictionResults(
                    diabetes = mapRisk(predMap["diabetes"] as? Map<*, *>, 73),
                    hypertension = mapRisk(predMap["hypertension"] as? Map<*, *>, 74),
                    heartDisease = mapRisk(predMap["heartDisease"] as? Map<*, *>, 69),
                    stroke = (predMap["stroke"] as? Map<*, *>)?.let { mapRisk(it, 0) },
                    kidneyDisease = (predMap["kidneyDisease"] as? Map<*, *>)?.let { mapRisk(it, 0) },
                    respiratory = (predMap["respiratory"] as? Map<*, *>)?.let { mapRisk(it, 0) },
                    dateGenerated = date
                )
                cloudHistory.add(predResult)
            }

            if (assessMap != null && latestAssessment == null) {
                val rawSymptoms = assessMap["symptoms"] as? List<*>
                val parsedSymptoms = rawSymptoms?.mapNotNull { it?.toString() } ?: emptyList()
                latestAssessment = AssessmentData(
                    age = assessMap["age"]?.toString() ?: "",
                    gender = assessMap["gender"]?.toString() ?: "",
                    height = assessMap["height"]?.toString() ?: "",
                    weight = assessMap["weight"]?.toString() ?: "",
                    bloodPressure = assessMap["bloodPressure"]?.toString() ?: "",
                    bloodSugar = assessMap["bloodSugar"]?.toString() ?: "",
                    heartRate = assessMap["heartRate"]?.toString() ?: "",
                    smokingStatus = assessMap["smokingStatus"]?.toString() ?: "Never",
                    exerciseFrequency = assessMap["exerciseFrequency"]?.toString() ?: "Weekly",
                    symptoms = parsedSymptoms
                )
            }
        }

        if (cloudHistory.isNotEmpty()) {
            latestPrediction = cloudHistory.first()
            db.savePredictionHistory(cloudHistory)
            db.savePredictionResults(latestPrediction)
            _predictionHistory.value = cloudHistory
            _predictionResults.value = latestPrediction
            if (latestAssessment != null) {
                _assessmentData.value = latestAssessment
                db.saveAssessmentData(latestAssessment)
            }
        }
    }

    /**
     * Load local cache immediately and attach real-time Cloud Firestore listeners
     * so changes on Web <-> Android sync automatically.
     */
    fun loadUserData() {
        val cachedAssessment = db.getAssessmentData()
        val cachedHistory = db.getPredictionHistory()
        val cachedPrediction = db.getPredictionResults() ?: cachedHistory.firstOrNull()
        _assessmentData.value = cachedAssessment
        _predictionHistory.value = cachedHistory
        _predictionResults.value = cachedPrediction
        _notifications.value = db.getNotifications()
        _reminders.value = db.getReminders()
        _feedbacks.value = db.getFeedbacks()

        userAssessmentsListener?.remove()
        rootAssessmentsListener?.remove()
        subDocsCache.clear()
        rootDocsCache.clear()

        val currentUser = auth.currentUser ?: return
        val uid = currentUser.uid
        val email = (currentUser.email ?: "").trim().lowercase()

        userAssessmentsListener = firestore.collection("users").document(uid)
            .collection("assessments")
            .addSnapshotListener { snap, error ->
                if (error != null) {
                    val msg = (error.message ?: "").lowercase()
                    _cloudSyncStatus.value = if (msg.contains("not_found") || msg.contains("does not exist")) "db-not-created" else "offline"
                    android.util.Log.w("MediTrustHealth", "Realtime subcollection sync notice: ${error.message}")
                    return@addSnapshotListener
                }
                subDocsCache.clear()
                snap?.documents?.forEach { d ->
                    val id = d.getString("id") ?: d.id
                    subDocsCache[id] = d
                }
                _cloudSyncStatus.value = "synced"
                processMergedCloudDocuments(uid, email)
            }

        rootAssessmentsListener = firestore.collection("assessments")
            .whereEqualTo("userId", uid)
            .addSnapshotListener { snap, error ->
                if (error != null) {
                    val msg = (error.message ?: "").lowercase()
                    if (_cloudSyncStatus.value == "idle") {
                        _cloudSyncStatus.value = if (msg.contains("not_found") || msg.contains("does not exist")) "db-not-created" else "offline"
                    }
                    return@addSnapshotListener
                }
                rootDocsCache.clear()
                snap?.documents?.forEach { d ->
                    val id = d.getString("id") ?: d.id
                    rootDocsCache[id] = d
                }
                _cloudSyncStatus.value = "synced"
                processMergedCloudDocuments(uid, email)
            }
    }

    /**
     * Submit Health Assessment, generate AI Predictions, and sync to Cloud Firestore
     */
    fun submitAssessment(data: AssessmentData) {
        _isGeneratingPrediction.value = true
        viewModelScope.launch(Dispatchers.IO) {
            val results = MockAIEngine.generatePrediction(data)

            db.saveAssessmentData(data)
            db.savePredictionResults(results)

            val currentHistory = db.getPredictionHistory().toMutableList()
            currentHistory.add(0, results)
            db.savePredictionHistory(currentHistory)

            withContext(Dispatchers.Main) {
                _assessmentData.value = data
                _predictionResults.value = results
                _predictionHistory.value = currentHistory
                _isGeneratingPrediction.value = false

                addNotification(
                    title = "Assessment Completed",
                    message = "Your health assessment has been submitted and saved successfully.",
                    type = "Assessment"
                )
                addNotification(
                    title = "AI Risk Prediction Generated",
                    message = "Evaluated 6 conditions: Diabetes (${results.diabetes.riskLevel}), Hypertension (${results.hypertension.riskLevel}), Heart Disease (${results.heartDisease.riskLevel}).",
                    type = "Prediction"
                )
            }

            val currentUser = auth.currentUser
            if (currentUser != null) {
                try {
                    val recordId = "assessment_${currentUser.uid}_${System.currentTimeMillis()}"
                    val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                        timeZone = TimeZone.getTimeZone("UTC")
                    }.format(Date())
                    val email = (currentUser.email ?: "").trim().lowercase()
                    persistSubcollections(currentUser.uid, email, recordId, nowIso, data, results)
                } catch (e: Exception) {
                    android.util.Log.w("MediTrustHealth", "Firestore assessment write notice: ${e.message}")
                }
            }
        }
    }

    fun recordReportExport(dateGenerated: String, filename: String = "MediTrust_AI_Report.pdf") {
        val currentUser = auth.currentUser ?: return
        val uid = currentUser.uid
        val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(Date())
        val reportId = "report_${uid}_${System.currentTimeMillis()}"
        val payload = hashMapOf<String, Any>(
            "reportId" to reportId,
            "userId" to uid,
            "filename" to filename,
            "dateGenerated" to dateGenerated,
            "exportedAt" to nowIso,
            "platform" to "android"
        )
        try {
            firestore.collection("users").document(uid)
                .collection("reports").document(reportId).set(payload, SetOptions.merge())
        } catch (_: Exception) {
        }
    }

    fun clearUserData() {
        userAssessmentsListener?.remove()
        rootAssessmentsListener?.remove()
        userAssessmentsListener = null
        rootAssessmentsListener = null
        subDocsCache.clear()
        rootDocsCache.clear()
        didAttemptLocalMigrationForUid = null
        _cloudSyncStatus.value = "idle"
        _assessmentData.value = null
        _predictionResults.value = null
        _predictionHistory.value = emptyList()
        _notifications.value = emptyList()
        _reminders.value = emptyList()
        _feedbacks.value = emptyList()
    }

    override fun onCleared() {
        super.onCleared()
        userAssessmentsListener?.remove()
        rootAssessmentsListener?.remove()
    }

    fun addNotification(title: String, message: String, type: String) {
        val sdf = SimpleDateFormat("MMM d, yyyy HH:mm", Locale.US)
        val time = sdf.format(Date())
        val newItem = NotificationItem(
            id = UUID.randomUUID().toString(),
            title = title,
            message = message,
            timestamp = time,
            isRead = false,
            type = type
        )
        val updated = _notifications.value.toMutableList()
        updated.add(0, newItem)
        db.saveNotifications(updated)
        _notifications.value = updated
    }

    fun markNotificationAsRead(id: String) {
        val updated = _notifications.value.map {
            if (it.id == id) it.copy(isRead = true) else it
        }
        db.saveNotifications(updated)
        _notifications.value = updated
    }

    fun markAllNotificationsAsRead() {
        val updated = _notifications.value.map { it.copy(isRead = true) }
        db.saveNotifications(updated)
        _notifications.value = updated
    }

    fun addReminder(title: String, hour: Int, minute: Int): ReminderItem {
        val newItem = ReminderItem(
            id = UUID.randomUUID().toString(),
            title = title,
            hour = hour,
            minute = minute,
            isEnabled = true
        )
        val updated = _reminders.value.toMutableList()
        updated.add(newItem)
        db.saveReminders(updated)
        _reminders.value = updated
        return newItem
    }

    fun toggleReminder(id: String, isEnabled: Boolean) {
        val updated = _reminders.value.map {
            if (it.id == id) it.copy(isEnabled = isEnabled) else it
        }
        db.saveReminders(updated)
        _reminders.value = updated
    }

    fun deleteReminder(id: String) {
        val updated = _reminders.value.filter { it.id != id }
        db.saveReminders(updated)
        _reminders.value = updated
    }

    fun submitFeedback(rating: Int, category: String, message: String, userEmail: String) {
        val sdf = SimpleDateFormat("MMM d, yyyy HH:mm", Locale.US)
        val time = sdf.format(Date())
        val newItem = FeedbackItem(
            id = UUID.randomUUID().toString(),
            rating = rating,
            category = category,
            message = message,
            timestamp = time,
            email = userEmail
        )
        val updated = _feedbacks.value.toMutableList()
        updated.add(newItem)
        db.saveFeedbacks(updated)
        _feedbacks.value = updated
    }
}
