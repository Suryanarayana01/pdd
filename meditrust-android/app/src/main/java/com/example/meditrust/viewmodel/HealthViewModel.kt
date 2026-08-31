package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.utils.MockAIEngine
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import com.example.meditrust.model.NotificationItem
import com.example.meditrust.model.ReminderItem
import com.example.meditrust.model.FeedbackItem
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

class HealthViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SharedPreferencesManager(application)

    private val _assessmentData = MutableStateFlow<AssessmentData?>(null)
    val assessmentData: StateFlow<AssessmentData?> = _assessmentData.asStateFlow()

    private val _predictionResults = MutableStateFlow<PredictionResults?>(null)
    val predictionResults: StateFlow<PredictionResults?> = _predictionResults.asStateFlow()

    private val _predictionHistory = MutableStateFlow<List<PredictionResults>>(emptyList())
    val predictionHistory: StateFlow<List<PredictionResults>> = _predictionHistory.asStateFlow()

    private val _notifications = MutableStateFlow<List<NotificationItem>>(emptyList())
    val notifications: StateFlow<List<NotificationItem>> = _notifications.asStateFlow()

    private val _reminders = MutableStateFlow<List<ReminderItem>>(emptyList())
    val reminders: StateFlow<List<ReminderItem>> = _reminders.asStateFlow()

    private val _feedbacks = MutableStateFlow<List<FeedbackItem>>(emptyList())
    val feedbacks: StateFlow<List<FeedbackItem>> = _feedbacks.asStateFlow()

    init {
        // Initial load if user is already logged in
        loadUserData()
    }

    fun loadUserData() {
        _assessmentData.value = db.getAssessmentData()
        _predictionResults.value = db.getPredictionResults()
        _predictionHistory.value = db.getPredictionHistory()
        _notifications.value = db.getNotifications()
        _reminders.value = db.getReminders()
        _feedbacks.value = db.getFeedbacks()
    }

    fun submitAssessment(data: AssessmentData) {
        viewModelScope.launch(Dispatchers.IO) {
            // Generate AI Prediction
            val results = MockAIEngine.generatePrediction(data)

            // Save scoped user data in localStorage (SharedPreferences)
            db.saveAssessmentData(data)
            db.savePredictionResults(results)

            // Append to prediction history list
            val currentHistory = db.getPredictionHistory().toMutableList()
            currentHistory.add(0, results) // Insert at front (most recent first)
            db.savePredictionHistory(currentHistory)

            // Update UI state flows on Main thread
            withContext(Dispatchers.Main) {
                _assessmentData.value = data
                _predictionResults.value = results
                _predictionHistory.value = currentHistory

                // Generate actual system-linked notifications
                addNotification(
                    title = "Assessment Completed",
                    message = "Your health assessment has been submitted successfully.",
                    type = "Assessment"
                )
                addNotification(
                    title = "AI Risk Prediction Generated",
                    message = "Risk levels calculated: Diabetes (${results.diabetes.riskLevel}), Hypertension (${results.hypertension.riskLevel}), Heart Disease (${results.heartDisease.riskLevel}).",
                    type = "Prediction"
                )
                addNotification(
                    title = "Health Report Generated",
                    message = "A new medical risk evaluation report is now available in your Reports tab.",
                    type = "Report"
                )

                // Conditional recommendations
                if (results.diabetes.riskLevel == "High" || results.diabetes.riskLevel == "Medium") {
                    addNotification(
                        title = "Important Recommendation",
                        message = "Fasting blood sugar or BMI levels are elevated. Reduce sugar intake and try to walk 30 minutes daily.",
                        type = "Recommendation"
                    )
                }
                if (results.hypertension.riskLevel == "High" || results.hypertension.riskLevel == "Medium") {
                    addNotification(
                        title = "Important Recommendation",
                        message = "Systolic blood pressure reading is elevated. Monitor sodium intake and practice stress relief.",
                        type = "Recommendation"
                    )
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

    // --- Notifications Actions ---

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

    // --- Reminders Actions ---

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

    // --- Feedback Actions ---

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
