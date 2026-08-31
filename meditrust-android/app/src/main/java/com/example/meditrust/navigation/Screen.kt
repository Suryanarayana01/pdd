package com.example.meditrust.navigation

sealed class Screen(val route: String) {
    object Splash : Screen("splash")
    object Login : Screen("login")
    object Register : Screen("register")
    object Dashboard : Screen("dashboard")
    object HealthAssessment : Screen("health_assessment")
    object AIHost : Screen("ai_host")
    object Reports : Screen("reports")
    object ResetPassword : Screen("reset_password")
    object Notifications : Screen("notifications")
    object AIHealthAssistant : Screen("ai_health_assistant")
    object Feedback : Screen("feedback")
    object HealthReminders : Screen("health_reminders")
    object EmergencySupport : Screen("emergency_support")
    object HealthHistory : Screen("health_history")
    object Profile : Screen("profile")
    object HelpAbout : Screen("help_about")
}
