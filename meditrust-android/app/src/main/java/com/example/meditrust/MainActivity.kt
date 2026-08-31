package com.example.meditrust

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.screens.*
import com.example.meditrust.ui.theme.MeditrustTheme
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel

class MainActivity : ComponentActivity() {

    private val authViewModel: AuthViewModel by viewModels()
    private val healthViewModel: HealthViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MeditrustTheme {
                val navController = rememberNavController()

                NavHost(
                    navController = navController,
                    startDestination = Screen.Splash.route
                ) {
                    composable(Screen.Splash.route) {
                        SplashScreen(
                            navController = navController,
                            authViewModel = authViewModel
                        )
                    }
                    composable(Screen.Login.route) {
                        LoginScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.Register.route) {
                        RegisterScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.ResetPassword.route) {
                        ResetPasswordScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.Dashboard.route) {
                        DashboardScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.HealthAssessment.route) {
                        HealthAssessmentScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.AIHost.route) {
                        AIHostScreen(
                            navController = navController,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.Reports.route) {
                        ReportsScreen(
                            navController = navController,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.Notifications.route) {
                        NotificationsScreen(
                            navController = navController,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.AIHealthAssistant.route) {
                        AIHealthAssistantScreen(
                            navController = navController,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.Feedback.route) {
                        FeedbackScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.HealthReminders.route) {
                        HealthRemindersScreen(
                            navController = navController,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.EmergencySupport.route) {
                        EmergencySupportScreen(
                            navController = navController
                        )
                    }
                    composable(Screen.HealthHistory.route) {
                        HealthHistoryScreen(
                            navController = navController,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.Profile.route) {
                        ProfileScreen(
                            navController = navController,
                            authViewModel = authViewModel,
                            healthViewModel = healthViewModel
                        )
                    }
                    composable(Screen.HelpAbout.route) {
                        HelpAboutScreen(
                            navController = navController
                        )
                    }
                }
            }
        }
    }
}
