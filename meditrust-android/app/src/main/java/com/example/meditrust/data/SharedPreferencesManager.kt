package com.example.meditrust.data

import android.content.Context
import android.content.SharedPreferences
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.model.UserProfile
import com.example.meditrust.model.NotificationItem
import com.example.meditrust.model.ReminderItem
import com.example.meditrust.model.FeedbackItem
import org.json.JSONArray
import org.json.JSONObject

class SharedPreferencesManager(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("meditrust_prefs", Context.MODE_PRIVATE)

    companion object {
        private const val KEY_REGISTERED_USERS = "medi_registered_users"
        private const val KEY_CURRENT_USER_EMAIL = "medi_current_user_email"
        private const val KEY_CURRENT_USER_ROLE = "medi_current_user_role"
        private const val KEY_CURRENT_USER_PROFILE = "medi_current_user_profile"
        private const val KEY_SB_ACCESS_TOKEN = "medi_sb_access_token"
        private const val KEY_SB_REFRESH_TOKEN = "medi_sb_refresh_token"
        private const val KEY_SB_UID = "medi_sb_uid"
        private const val PREFIX_ASSESSMENT = "assessment_"
        private const val PREFIX_PREDICTION = "prediction_"
        private const val PREFIX_HISTORY = "history_"
        private const val PREFIX_NOTIFICATIONS = "notifications_"
        private const val PREFIX_REMINDERS = "reminders_"
        private const val PREFIX_FEEDBACK = "feedback_"
    }

    // --- User Registry Operations ---

    fun getRegisteredUsers(): List<UserProfile> {
        val jsonStr = prefs.getString(KEY_REGISTERED_USERS, "[]") ?: "[]"
        val list = mutableListOf<UserProfile>()
        try {
            val arr = JSONArray(jsonStr)
            for (i in 0 until arr.length()) {
                list.add(UserProfile.fromJsonObject(arr.getJSONObject(i)))
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return list
    }

    fun saveRegisteredUsers(users: List<UserProfile>) {
        try {
            val arr = JSONArray()
            users.forEach { arr.put(it.toJsonObject()) }
            prefs.edit().putString(KEY_REGISTERED_USERS, arr.toString()).apply()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    // --- Active Session Operations ---

    fun getLoggedInUserEmail(): String? {
        return prefs.getString(KEY_CURRENT_USER_EMAIL, null)
    }

    fun setLoggedInUserEmail(email: String?) {
        if (email != null) {
            prefs.edit().putString(KEY_CURRENT_USER_EMAIL, email.trim().lowercase()).apply()
        } else {
            prefs.edit().remove(KEY_CURRENT_USER_EMAIL).apply()
        }
    }

    fun getLoggedInUserRole(): String {
        return prefs.getString(KEY_CURRENT_USER_ROLE, "patient") ?: "patient"
    }

    fun setLoggedInUserRole(role: String) {
        prefs.edit().putString(KEY_CURRENT_USER_ROLE, "patient").apply()
    }

    fun saveLoggedInUserProfile(user: UserProfile) {
        try {
            prefs.edit().putString(KEY_CURRENT_USER_PROFILE, user.toJsonObject().toString()).apply()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun getLoggedInUserProfile(): UserProfile? {
        val jsonStr = prefs.getString(KEY_CURRENT_USER_PROFILE, null) ?: return null
        return try {
            UserProfile.fromJsonObject(JSONObject(jsonStr))
        } catch (e: Exception) {
            null
        }
    }

    fun getLoggedInUser(): UserProfile? {
        val cached = getLoggedInUserProfile()
        if (cached != null) return cached
        val email = getLoggedInUserEmail() ?: return null
        return getRegisteredUsers().find { it.email.lowercase() == email.lowercase() || it.mobile == email }
    }

    // --- Scoped User Health Data Operations ---

    private fun getUserScopedKey(prefix: String): String? {
        val userEmail = getLoggedInUserEmail() ?: return null
        // Scoped key using email to cleanly isolate User A from User B
        return "$prefix${userEmail.lowercase().replace("@", "_").replace(".", "_")}"
    }

    fun getAssessmentData(): AssessmentData? {
        val key = getUserScopedKey(PREFIX_ASSESSMENT) ?: return null
        val jsonStr = prefs.getString(key, null) ?: return null
        return try {
            AssessmentData.fromJsonObject(JSONObject(jsonStr))
        } catch (e: Exception) {
            null
        }
    }

    fun saveAssessmentData(data: AssessmentData) {
        val key = getUserScopedKey(PREFIX_ASSESSMENT) ?: return
        prefs.edit().putString(key, data.toJsonObject().toString()).apply()
    }

    fun getPredictionResults(): PredictionResults? {
        val key = getUserScopedKey(PREFIX_PREDICTION) ?: return null
        val jsonStr = prefs.getString(key, null) ?: return null
        return try {
            PredictionResults.fromJsonObject(JSONObject(jsonStr))
        } catch (e: Exception) {
            null
        }
    }

    fun savePredictionResults(results: PredictionResults) {
        val key = getUserScopedKey(PREFIX_PREDICTION) ?: return
        prefs.edit().putString(key, results.toJsonObject().toString()).apply()
    }

    fun getPredictionHistory(): List<PredictionResults> {
        val key = getUserScopedKey(PREFIX_HISTORY) ?: return emptyList()
        val jsonStr = prefs.getString(key, "[]") ?: "[]"
        val list = mutableListOf<PredictionResults>()
        try {
            val arr = JSONArray(jsonStr)
            for (i in 0 until arr.length()) {
                list.add(PredictionResults.fromJsonObject(arr.getJSONObject(i)))
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return list
    }

    fun savePredictionHistory(history: List<PredictionResults>) {
        val key = getUserScopedKey(PREFIX_HISTORY) ?: return
        try {
            val arr = JSONArray()
            history.forEach { arr.put(it.toJsonObject()) }
            prefs.edit().putString(key, arr.toString()).apply()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun getNotifications(): List<NotificationItem> {
        val key = getUserScopedKey(PREFIX_NOTIFICATIONS) ?: return emptyList()
        val jsonStr = prefs.getString(key, "[]") ?: "[]"
        val list = mutableListOf<NotificationItem>()
        try {
            val arr = JSONArray(jsonStr)
            for (i in 0 until arr.length()) {
                list.add(NotificationItem.fromJsonObject(arr.getJSONObject(i)))
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return list
    }

    fun saveNotifications(notifications: List<NotificationItem>) {
        val key = getUserScopedKey(PREFIX_NOTIFICATIONS) ?: return
        try {
            val arr = JSONArray()
            notifications.forEach { arr.put(it.toJsonObject()) }
            prefs.edit().putString(key, arr.toString()).apply()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun getReminders(): List<ReminderItem> {
        val key = getUserScopedKey(PREFIX_REMINDERS) ?: return emptyList()
        val jsonStr = prefs.getString(key, "[]") ?: "[]"
        val list = mutableListOf<ReminderItem>()
        try {
            val arr = JSONArray(jsonStr)
            for (i in 0 until arr.length()) {
                list.add(ReminderItem.fromJsonObject(arr.getJSONObject(i)))
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return list
    }

    fun saveReminders(reminders: List<ReminderItem>) {
        val key = getUserScopedKey(PREFIX_REMINDERS) ?: return
        try {
            val arr = JSONArray()
            reminders.forEach { arr.put(it.toJsonObject()) }
            prefs.edit().putString(key, arr.toString()).apply()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun getFeedbacks(): List<FeedbackItem> {
        val key = getUserScopedKey(PREFIX_FEEDBACK) ?: return emptyList()
        val jsonStr = prefs.getString(key, "[]") ?: "[]"
        val list = mutableListOf<FeedbackItem>()
        try {
            val arr = JSONArray(jsonStr)
            for (i in 0 until arr.length()) {
                list.add(FeedbackItem.fromJsonObject(arr.getJSONObject(i)))
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return list
    }

    fun saveFeedbacks(feedbacks: List<FeedbackItem>) {
        val key = getUserScopedKey(PREFIX_FEEDBACK) ?: return
        try {
            val arr = JSONArray()
            feedbacks.forEach { arr.put(it.toJsonObject()) }
            prefs.edit().putString(key, arr.toString()).apply()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun getGeminiApiKey(): String {
        return prefs.getString("medi_gemini_api_key", "") ?: ""
    }

    fun saveGeminiApiKey(key: String) {
        val clean = key.trim()
        if (clean.isEmpty()) {
            prefs.edit().remove("medi_gemini_api_key").apply()
        } else {
            prefs.edit().putString("medi_gemini_api_key", clean).apply()
        }
    }

    fun saveSupabaseSession(accessToken: String, refreshToken: String, uid: String, email: String) {
        prefs.edit()
            .putString(KEY_SB_ACCESS_TOKEN, accessToken)
            .putString(KEY_SB_REFRESH_TOKEN, refreshToken)
            .putString(KEY_SB_UID, uid)
            .putString(KEY_CURRENT_USER_EMAIL, email.trim().lowercase())
            .apply()
    }

    fun getSupabaseAccessToken(): String? = prefs.getString(KEY_SB_ACCESS_TOKEN, null)

    fun getSupabaseRefreshToken(): String? = prefs.getString(KEY_SB_REFRESH_TOKEN, null)

    fun getSupabaseUid(): String? = prefs.getString(KEY_SB_UID, null)

    fun clearSession() {
        prefs.edit()
            .remove(KEY_CURRENT_USER_EMAIL)
            .remove(KEY_CURRENT_USER_ROLE)
            .remove(KEY_CURRENT_USER_PROFILE)
            .remove(KEY_SB_ACCESS_TOKEN)
            .remove(KEY_SB_REFRESH_TOKEN)
            .remove(KEY_SB_UID)
            .apply()
    }
}
