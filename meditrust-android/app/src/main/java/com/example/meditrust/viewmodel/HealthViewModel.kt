package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.data.SupabaseApi
import com.example.meditrust.data.SupabaseAssessmentsResult
import com.example.meditrust.data.SupabaseAuthResult
import com.example.meditrust.model.*
import com.example.meditrust.utils.MockAIEngine
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.*

class HealthViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SharedPreferencesManager(application)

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

    private var lastSubmittedRecordId: String? = null
    private var didAttemptLocalMigrationForUid: String? = null

    init {
        loadUserData()
    }

    private fun parseFactors(arr: JSONArray?): List<ContributingFactor> {
        if (arr == null) return emptyList()
        val list = mutableListOf<ContributingFactor>()
        for (i in 0 until arr.length()) {
            val item = arr.optJSONObject(i) ?: continue
            list.add(
                ContributingFactor(
                    name = item.optString("name", ""),
                    weight = item.optInt("weight", 0),
                    color = item.optString("color", "#000000"),
                    description = item.optString("description", "")
                )
            )
        }
        return list
    }

    private fun mapRisk(obj: JSONObject?, defaultConf: Int): RiskPrediction {
        val missingArr = obj?.optJSONArray("missingMeasurements")
        val missingList = mutableListOf<String>()
        if (missingArr != null) {
            for (i in 0 until missingArr.length()) {
                val m = missingArr.optString(i, "")
                if (m.isNotBlank()) missingList.add(m)
            }
        }
        return RiskPrediction(
            riskPercentage = obj?.optInt("riskPercentage", 15) ?: 15,
            riskLevel = obj?.optString("riskLevel", "Low") ?: "Low",
            confidenceScore = obj?.optInt("confidenceScore", defaultConf) ?: defaultConf,
            predictionMethod = obj?.optString("predictionMethod", "") ?: "",
            isExperimental = obj?.optBoolean("isExperimental", true) ?: true,
            insufficientDataForReliableScreening = obj?.optBoolean("insufficientDataForReliableScreening", false) ?: false,
            missingMeasurements = missingList,
            clinicalLimitations = obj?.optString("clinicalLimitations", "") ?: "",
            primaryInsight = obj?.optString("primaryInsight", "") ?: "",
            contributingFactors = parseFactors(obj?.optJSONArray("contributingFactors")),
            recommendation = obj?.optString("recommendation", "") ?: ""
        )
    }

    private fun riskToJson(r: RiskPrediction): JSONObject = JSONObject().apply {
        put("riskPercentage", r.riskPercentage)
        put("riskLevel", r.riskLevel)
        put("confidenceScore", r.confidenceScore)
        if (r.predictionMethod.isNotBlank()) put("predictionMethod", r.predictionMethod)
        put("isExperimental", r.isExperimental)
        put("insufficientDataForReliableScreening", r.insufficientDataForReliableScreening)
        if (r.missingMeasurements.isNotEmpty()) put("missingMeasurements", JSONArray(r.missingMeasurements))
        if (r.clinicalLimitations.isNotBlank()) put("clinicalLimitations", r.clinicalLimitations)
        put("primaryInsight", r.primaryInsight)
        put("recommendation", r.recommendation)
        put("contributingFactors", JSONArray().apply {
            r.contributingFactors.forEach { f ->
                put(JSONObject().apply {
                    put("name", f.name)
                    put("weight", f.weight)
                    put("color", f.color)
                    put("description", f.description)
                })
            }
        })
    }

    private fun buildSupabaseRow(
        recordId: String,
        uid: String,
        nowIso: String,
        data: AssessmentData,
        results: PredictionResults
    ): JSONObject {
        val clinicalObj = data.clinicalDetailsToJson()
        val predObj = JSONObject().apply {
            put("dateGenerated", results.dateGenerated)
            put("_clinicalDetails", clinicalObj)
            put("diabetes", riskToJson(results.diabetes))
            put("hypertension", riskToJson(results.hypertension))
            put("heartDisease", riskToJson(results.heartDisease))
            results.stroke?.let { put("stroke", riskToJson(it)) }
            results.kidneyDisease?.let { put("kidneyDisease", riskToJson(it)) }
            results.respiratory?.let { put("respiratory", riskToJson(it)) }
        }
        return JSONObject().apply {
            put("id", recordId)
            put("user_id", uid)
            put("age", data.age)
            put("gender", data.gender)
            put("height", data.height)
            put("weight", data.weight)
            put("blood_pressure", data.bloodPressure)
            put("blood_sugar", data.bloodSugar)
            put("heart_rate", data.heartRate)
            put("smoking_status", data.smokingStatus)
            put("exercise_frequency", data.exerciseFrequency)
            put("symptoms", JSONArray(data.symptoms))
            put("clinical_details", clinicalObj)
            put("prediction", predObj)
            put("date_generated", results.dateGenerated)
            put("created_at", nowIso)
        }
    }

    private fun applySupabaseRows(uid: String, accessToken: String, rows: List<JSONObject>) {
        if (rows.isEmpty() && didAttemptLocalMigrationForUid != uid) {
            didAttemptLocalMigrationForUid = uid
            val localAssess = db.getAssessmentData()
            val localPred = db.getPredictionResults()
            if (localAssess != null && localPred != null) {
                val deterministicId = "assessment_${uid}_migrated_${localAssess.hashCode().toUInt()}"
                val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                    timeZone = TimeZone.getTimeZone("UTC")
                }.format(Date())
                viewModelScope.launch {
                    SupabaseApi.upsertAssessment(
                        accessToken,
                        buildSupabaseRow(deterministicId, uid, nowIso, localAssess, localPred)
                    )
                }
            }
            return
        }

        val cloudHistory = mutableListOf<PredictionResults>()
        var latestAssessment: AssessmentData? = null

        for (row in rows) {
            val predObj = row.optJSONObject("prediction")
            if (predObj != null) {
                val date = predObj.optString("dateGenerated").ifBlank { row.optString("date_generated", "") }
                val predResult = PredictionResults(
                    diabetes = mapRisk(predObj.optJSONObject("diabetes"), 73),
                    hypertension = mapRisk(predObj.optJSONObject("hypertension"), 74),
                    heartDisease = mapRisk(predObj.optJSONObject("heartDisease"), 69),
                    stroke = predObj.optJSONObject("stroke")?.let { mapRisk(it, 0) },
                    kidneyDisease = predObj.optJSONObject("kidneyDisease")?.let { mapRisk(it, 0) },
                    respiratory = predObj.optJSONObject("respiratory")?.let { mapRisk(it, 0) },
                    dateGenerated = date
                )
                cloudHistory.add(predResult)
            }

            if (latestAssessment == null) {
                val symArr = row.optJSONArray("symptoms")
                val parsedSymptoms = mutableListOf<String>()
                if (symArr != null) {
                    for (i in 0 until symArr.length()) {
                        val s = symArr.optString(i, "")
                        if (s.isNotBlank()) parsedSymptoms.add(s)
                    }
                }
                val clinObj = row.optJSONObject("clinical_details") ?: predObj?.optJSONObject("_clinicalDetails")
                latestAssessment = AssessmentData(
                    age = row.optString("age", ""),
                    gender = row.optString("gender", ""),
                    height = row.optString("height", ""),
                    weight = row.optString("weight", ""),
                    bloodPressure = row.optString("blood_pressure", ""),
                    bloodSugar = row.optString("blood_sugar", ""),
                    heartRate = row.optString("heart_rate", ""),
                    smokingStatus = row.optString("smoking_status", "Never").ifBlank { "Never" },
                    exerciseFrequency = row.optString("exercise_frequency", "Weekly").ifBlank { "Weekly" },
                    symptoms = parsedSymptoms,
                    glucoseType = clinObj?.optString("glucoseType", "Fasting")?.ifBlank { "Fasting" } ?: "Fasting",
                    familyHistory = clinObj?.optString("familyHistory", "") ?: "",
                    totalCholesterol = clinObj?.optString("totalCholesterol", "") ?: "",
                    hdlCholesterol = clinObj?.optString("hdlCholesterol", "") ?: "",
                    ldlCholesterol = clinObj?.optString("ldlCholesterol", "") ?: "",
                    hba1c = clinObj?.optString("hba1c", "") ?: "",
                    serumCreatinine = clinObj?.optString("serumCreatinine", "") ?: "",
                    egfr = clinObj?.optString("egfr", "") ?: "",
                    uacr = clinObj?.optString("uacr", "") ?: "",
                    spo2 = clinObj?.optString("spo2", "") ?: "",
                    previousMedicalHistory = clinObj?.optString("previousMedicalHistory", "") ?: "",
                    medicationHistory = clinObj?.optString("medicationHistory", "") ?: "",
                    strokeTiaHistory = clinObj?.optBoolean("strokeTiaHistory", false) ?: false,
                    atrialFibrillationHistory = clinObj?.optBoolean("atrialFibrillationHistory", false) ?: false,
                    respiratoryHistory = clinObj?.optString("respiratoryHistory", "") ?: "",
                    moodState = clinObj?.optString("moodState", "Balanced / Neutral")?.ifBlank { "Balanced / Neutral" } ?: "Balanced / Neutral",
                    stressLevel = clinObj?.optInt("stressLevel", 4) ?: 4,
                    sleepHours = clinObj?.optString("sleepHours", "7")?.ifBlank { "7" } ?: "7",
                    sleepQuality = clinObj?.optString("sleepQuality", "Restful")?.ifBlank { "Restful" } ?: "Restful",
                    socialEngagement = clinObj?.optString("socialEngagement", "Moderate")?.ifBlank { "Moderate" } ?: "Moderate",
                    focusEnergy = clinObj?.optString("focusEnergy", "Moderate")?.ifBlank { "Moderate" } ?: "Moderate",
                    behavioralTriggers = clinObj?.optString("behavioralTriggers", "") ?: ""
                )
                lastSubmittedRecordId = row.optString("id", "").ifBlank { lastSubmittedRecordId }
            }
        }

        if (cloudHistory.isNotEmpty()) {
            val latestPrediction = cloudHistory.first()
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

        var accessToken = db.getSupabaseAccessToken() ?: return
        val uid = db.getSupabaseUid() ?: db.getLoggedInUserProfile()?.uid ?: return
        val refreshToken = db.getSupabaseRefreshToken()

        _cloudSyncStatus.value = "syncing"
        viewModelScope.launch {
            var res = SupabaseApi.fetchAssessments(accessToken, uid)
            if (res is SupabaseAssessmentsResult.Error && !refreshToken.isNullOrBlank()) {
                when (val refreshed = SupabaseApi.refreshSession(refreshToken)) {
                    is SupabaseAuthResult.Authenticated -> {
                        accessToken = refreshed.session.accessToken
                        db.saveSupabaseSession(
                            refreshed.session.accessToken,
                            refreshed.session.refreshToken,
                            refreshed.session.profile.uid,
                            refreshed.session.profile.email
                        )
                        res = SupabaseApi.fetchAssessments(accessToken, uid)
                    }
                    else -> Unit
                }
            }

            when (res) {
                is SupabaseAssessmentsResult.Success -> {
                    _cloudSyncStatus.value = "synced"
                    applySupabaseRows(uid, accessToken, res.rows)
                }
                is SupabaseAssessmentsResult.MissingSchema -> {
                    _cloudSyncStatus.value = "db-not-created"
                }
                is SupabaseAssessmentsResult.Error -> {
                    _cloudSyncStatus.value = "offline"
                    android.util.Log.w("MediTrustHealth", "Supabase sync notice: ${res.message}")
                }
            }
        }
    }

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

            val accessToken = db.getSupabaseAccessToken()
            val uid = db.getSupabaseUid() ?: db.getLoggedInUserProfile()?.uid
            if (!accessToken.isNullOrBlank() && !uid.isNullOrBlank()) {
                val recordId = "assessment_${uid}_${System.currentTimeMillis()}"
                lastSubmittedRecordId = recordId
                val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
                    timeZone = TimeZone.getTimeZone("UTC")
                }.format(Date())
                val row = buildSupabaseRow(recordId, uid, nowIso, data, results)
                val ok = SupabaseApi.upsertAssessment(accessToken, row)
                if (ok) {
                    _cloudSyncStatus.value = "synced"
                }
            }
        }
    }

    fun recordReportExport(dateGenerated: String, filename: String = "MindTrack_AI_Report.pdf") {
        val accessToken = db.getSupabaseAccessToken() ?: return
        val recordId = lastSubmittedRecordId ?: return
        val nowIso = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
            timeZone = TimeZone.getTimeZone("UTC")
        }.format(Date())
        viewModelScope.launch {
            SupabaseApi.markReportExported(accessToken, recordId, nowIso)
        }
    }

    fun clearUserData() {
        didAttemptLocalMigrationForUid = null
        lastSubmittedRecordId = null
        _cloudSyncStatus.value = "idle"
        _assessmentData.value = null
        _predictionResults.value = null
        _predictionHistory.value = emptyList()
        _notifications.value = emptyList()
        _reminders.value = emptyList()
        _feedbacks.value = emptyList()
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
