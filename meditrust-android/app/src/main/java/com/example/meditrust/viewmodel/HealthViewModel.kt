package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.model.*
import com.example.meditrust.utils.MockAIEngine
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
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

    private val _notifications = MutableStateFlow<List<NotificationItem>>(emptyList())
    val notifications: StateFlow<List<NotificationItem>> = _notifications.asStateFlow()

    private val _reminders = MutableStateFlow<List<ReminderItem>>(emptyList())
    val reminders: StateFlow<List<ReminderItem>> = _reminders.asStateFlow()

    private val _feedbacks = MutableStateFlow<List<FeedbackItem>>(emptyList())
    val feedbacks: StateFlow<List<FeedbackItem>> = _feedbacks.asStateFlow()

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

    /**
     * Load user data from local storage and sync with Cloud Firestore
     */
    fun loadUserData() {
        // 1. Load from local cache immediately
        val cachedAssessment = db.getAssessmentData()
        val cachedHistory = db.getPredictionHistory()
        val cachedPrediction = db.getPredictionResults() ?: cachedHistory.firstOrNull()
        _assessmentData.value = cachedAssessment
        _predictionHistory.value = cachedHistory
        _predictionResults.value = cachedPrediction
        _notifications.value = db.getNotifications()
        _reminders.value = db.getReminders()
        _feedbacks.value = db.getFeedbacks()

        // 2. Sync from Cloud Firestore if user is authenticated
        val currentUser = auth.currentUser
        if (currentUser != null) {
            viewModelScope.launch(Dispatchers.IO) {
                try {
                    firestore.collection("assessments")
                        .whereEqualTo("userId", currentUser.uid)
                        .get()
                        .addOnSuccessListener { querySnapshot ->
                            if (!querySnapshot.isEmpty) {
                                val cloudHistory = mutableListOf<PredictionResults>()
                                var latestAssessment: AssessmentData? = null
                                var latestPrediction: PredictionResults? = null

                                for (doc in querySnapshot.documents) {
                                    val predMap = doc.get("predictionResults") as? Map<*, *>
                                    val assessMap = doc.get("assessmentData") as? Map<*, *>

                                    if (predMap != null) {
                                        val date = predMap["dateGenerated"] as? String ?: ""
                                        val diabMap = predMap["diabetes"] as? Map<*, *>
                                        val htnMap = predMap["hypertension"] as? Map<*, *>
                                        val hdMap = predMap["heartDisease"] as? Map<*, *>

                                        val diab = RiskPrediction(
                                            riskPercentage = (diabMap?.get("riskPercentage") as? Number)?.toInt() ?: 15,
                                            riskLevel = diabMap?.get("riskLevel") as? String ?: "Low",
                                            confidenceScore = (diabMap?.get("confidenceScore") as? Number)?.toInt() ?: 73,
                                            primaryInsight = diabMap?.get("primaryInsight") as? String ?: "",
                                            contributingFactors = parseFactors(diabMap?.get("contributingFactors")),
                                            recommendation = diabMap?.get("recommendation") as? String ?: ""
                                        )
                                        val htn = RiskPrediction(
                                            riskPercentage = (htnMap?.get("riskPercentage") as? Number)?.toInt() ?: 15,
                                            riskLevel = htnMap?.get("riskLevel") as? String ?: "Low",
                                            confidenceScore = (htnMap?.get("confidenceScore") as? Number)?.toInt() ?: 74,
                                            primaryInsight = htnMap?.get("primaryInsight") as? String ?: "",
                                            contributingFactors = parseFactors(htnMap?.get("contributingFactors")),
                                            recommendation = htnMap?.get("recommendation") as? String ?: ""
                                        )
                                        val hd = RiskPrediction(
                                            riskPercentage = (hdMap?.get("riskPercentage") as? Number)?.toInt() ?: 15,
                                            riskLevel = hdMap?.get("riskLevel") as? String ?: "Low",
                                            confidenceScore = (hdMap?.get("confidenceScore") as? Number)?.toInt() ?: 69,
                                            primaryInsight = hdMap?.get("primaryInsight") as? String ?: "",
                                            contributingFactors = parseFactors(hdMap?.get("contributingFactors")),
                                            recommendation = hdMap?.get("recommendation") as? String ?: ""
                                        )

                                        val predResult = PredictionResults(
                                            diabetes = diab,
                                            hypertension = htn,
                                            heartDisease = hd,
                                            dateGenerated = date
                                        )
                                        cloudHistory.add(predResult)
                                    }

                                    if (assessMap != null && latestAssessment == null) {
                                        @Suppress("UNCHECKED_CAST")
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
                                            symptoms = (assessMap["symptoms"] as? List<String>) ?: emptyList()
                                        )
                                    }
                                }

                                if (cloudHistory.isNotEmpty()) {
                                    latestPrediction = cloudHistory.first()
                                    _predictionHistory.value = cloudHistory
                                    db.savePredictionHistory(cloudHistory)

                                    if (latestPrediction != null) {
                                        _predictionResults.value = latestPrediction
                                        db.savePredictionResults(latestPrediction)
                                    }
                                    if (latestAssessment != null) {
                                        _assessmentData.value = latestAssessment
                                        db.saveAssessmentData(latestAssessment)
                                    }
                                }
                            }
                        }
                        .addOnFailureListener { e ->
                            android.util.Log.w("MediTrustHealth", "Firestore sync note: ${e.message}")
                        }
                } catch (e: Exception) {
                    android.util.Log.w("MediTrustHealth", "Load user data cloud sync note: ${e.message}")
                }
            }
        }
    }

    /**
     * Submit Health Assessment, generate AI Predictions, and sync to Cloud Firestore
     */
    fun submitAssessment(data: AssessmentData) {
        _isGeneratingPrediction.value = true
        viewModelScope.launch(Dispatchers.IO) {
            val results = MockAIEngine.generatePrediction(data)

            // Save to local cache immediately
            db.saveAssessmentData(data)
            db.savePredictionResults(results)

            val currentHistory = db.getPredictionHistory().toMutableList()
            currentHistory.add(0, results)
            db.savePredictionHistory(currentHistory)

            // Update UI state immediately so AIHostScreen displays results with zero lag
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
                    message = "Risk levels calculated: Diabetes (${results.diabetes.riskLevel}), Hypertension (${results.hypertension.riskLevel}), Heart Disease (${results.heartDisease.riskLevel}).",
                    type = "Prediction"
                )
            }

            // Persist to Cloud Firestore asynchronously in background
            val currentUser = auth.currentUser
            if (currentUser != null) {
                try {
                    val recordId = "assessment_${currentUser.uid}_${System.currentTimeMillis()}"
                    val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                        timeZone = TimeZone.getTimeZone("UTC")
                    }.format(Date())

                    val assessmentMap = hashMapOf(
                        "id" to recordId,
                        "userId" to currentUser.uid,
                        "userEmail" to (currentUser.email ?: ""),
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
                        "predictionResults" to hashMapOf(
                            "dateGenerated" to results.dateGenerated,
                            "diabetes" to hashMapOf(
                                "riskPercentage" to results.diabetes.riskPercentage,
                                "riskLevel" to results.diabetes.riskLevel,
                                "confidenceScore" to results.diabetes.confidenceScore,
                                "primaryInsight" to results.diabetes.primaryInsight,
                                "recommendation" to results.diabetes.recommendation,
                                "contributingFactors" to results.diabetes.contributingFactors.map { f ->
                                    hashMapOf("name" to f.name, "weight" to f.weight, "color" to f.color, "description" to f.description)
                                }
                            ),
                            "hypertension" to hashMapOf(
                                "riskPercentage" to results.hypertension.riskPercentage,
                                "riskLevel" to results.hypertension.riskLevel,
                                "confidenceScore" to results.hypertension.confidenceScore,
                                "primaryInsight" to results.hypertension.primaryInsight,
                                "recommendation" to results.hypertension.recommendation,
                                "contributingFactors" to results.hypertension.contributingFactors.map { f ->
                                    hashMapOf("name" to f.name, "weight" to f.weight, "color" to f.color, "description" to f.description)
                                }
                            ),
                            "heartDisease" to hashMapOf(
                                "riskPercentage" to results.heartDisease.riskPercentage,
                                "riskLevel" to results.heartDisease.riskLevel,
                                "confidenceScore" to results.heartDisease.confidenceScore,
                                "primaryInsight" to results.heartDisease.primaryInsight,
                                "recommendation" to results.heartDisease.recommendation,
                                "contributingFactors" to results.heartDisease.contributingFactors.map { f ->
                                    hashMapOf("name" to f.name, "weight" to f.weight, "color" to f.color, "description" to f.description)
                                }
                            )
                        )
                    )

                    firestore.collection("assessments").document(recordId).set(assessmentMap)
                    firestore.collection("users").document(currentUser.uid)
                        .collection("assessments").document(recordId).set(assessmentMap)
                } catch (e: Exception) {
                    android.util.Log.w("MediTrustHealth", "Firestore assessment write notice: ${e.message}")
                }
            }
        }
    }

    fun clearUserData() {
        _assessmentData.value = null
        _predictionResults.value = null
        _predictionHistory.value = emptyList()
        _notifications.value = emptyList()
        _reminders.value = emptyList()
        _feedbacks.value = emptyList()
    }

    // ==========================================
    // NOTIFICATIONS & REMINDERS
    // ==========================================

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
