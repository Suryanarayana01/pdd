package com.example.meditrust

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.navigation.NavController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.screens.*
import com.example.meditrust.ui.theme.MeditrustTheme
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel
import com.google.firebase.auth.FirebaseAuth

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
                    // --- Public / Unprotected Splash & Auth Screens ---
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

                    // --- Common Protected Core Healthcare Routes ---
                    composable(Screen.Dashboard.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            DashboardScreen(
                                navController = navController,
                                authViewModel = authViewModel,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.HealthAssessment.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            HealthAssessmentScreen(
                                navController = navController,
                                authViewModel = authViewModel,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.AIHost.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            AIHostScreen(
                                navController = navController,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.Reports.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            ReportsScreen(
                                navController = navController,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.AIHealthAssistant.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            AIHealthAssistantScreen(
                                navController = navController,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.HealthReminders.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            HealthRemindersScreen(
                                navController = navController,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.HealthHistory.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            HealthHistoryScreen(
                                navController = navController,
                                healthViewModel = healthViewModel
                            )
                        }
                    }

                    // --- Shared Authenticated Routes ---
                    composable(Screen.Profile.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            ProfileScreen(
                                navController = navController,
                                authViewModel = authViewModel,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.Notifications.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            NotificationsScreen(
                                navController = navController,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.Feedback.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            FeedbackScreen(
                                navController = navController,
                                authViewModel = authViewModel,
                                healthViewModel = healthViewModel
                            )
                        }
                    }
                    composable(Screen.EmergencySupport.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            EmergencySupportScreen(
                                navController = navController
                            )
                        }
                    }
                    composable(Screen.HelpAbout.route) {
                        ProtectedRoute(
                            navController = navController,
                            authViewModel = authViewModel
                        ) {
                            HelpAboutScreen(
                                navController = navController
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ProtectedRoute(
    navController: NavController,
    authViewModel: AuthViewModel,
    content: @Composable () -> Unit
) {
    val loggedInUser by authViewModel.loggedInUser.collectAsState()
    val firebaseUser = FirebaseAuth.getInstance().currentUser
    val isAuth = firebaseUser != null || loggedInUser != null

    LaunchedEffect(isAuth) {
        if (!isAuth) {
            navController.navigate(Screen.Login.route) {
                popUpTo(Screen.Dashboard.route) { inclusive = true }
            }
        }
    }

    if (isAuth) {
        content()
    }
}
