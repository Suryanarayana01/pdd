package com.example.meditrust.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.DarkNavy
import com.example.meditrust.ui.theme.MedicalTeal
import com.example.meditrust.viewmodel.AuthViewModel
import kotlinx.coroutines.delay

@Composable
fun SplashScreen(
    navController: NavController,
    authViewModel: AuthViewModel
) {
    LaunchedEffect(Unit) {
        // Fast, smooth branded delay
        delay(500)

        val auth = com.google.firebase.auth.FirebaseAuth.getInstance()
        val currentUser = auth.currentUser
        if (currentUser != null) {
            // Pre-load user profile in background and transition directly to Dashboard
            authViewModel.loadFirestoreUserProfile(currentUser.uid, currentUser.email ?: "", currentUser.displayName ?: "")
            navController.navigate(Screen.Dashboard.route) {
                popUpTo(Screen.Splash.route) { inclusive = true }
            }
        } else {
            // Transition directly to Login screen without blocking
            navController.navigate(Screen.Login.route) {
                popUpTo(Screen.Splash.route) { inclusive = true }
            }
        }
    }

    // Heartbeat scale animation
    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    val scale by infiniteTransition.animateFloat(
        initialValue = 0.8f,
        targetValue = 1.2f,
        animationSpec = infiniteRepeatable(
            animation = tween(800, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "heartScale"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC)), // Slate 50 clean light bg
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            // Heartbeat Pulse Icon
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Favorite,
                    contentDescription = "Heart Pulse",
                    tint = MedicalTeal,
                    modifier = Modifier.size(56.dp * scale)
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // App Name
            Text(
                text = "MediTrust AI",
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold,
                color = DarkNavy
            )

            Spacer(modifier = Modifier.height(8.dp))

            // Subtitle
            Text(
                text = "Explainable AI for Predictive Healthcare",
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFF64748B) // Slate 500
            )

            Spacer(modifier = Modifier.height(48.dp))

            // Heartbeat Line Art
            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(60.dp)
                    .padding(horizontal = 48.dp)
            ) {
                val path = Path().apply {
                    val w = size.width
                    val h = size.height
                    moveTo(0f, h / 2)
                    lineTo(w * 0.3f, h / 2)
                    lineTo(w * 0.35f, h * 0.2f)
                    lineTo(w * 0.4f, h * 0.8f)
                    lineTo(w * 0.45f, h / 2)
                    lineTo(w * 0.5f, h / 2)
                    lineTo(w * 0.53f, h * 0.1f)
                    lineTo(w * 0.57f, h * 0.9f)
                    lineTo(w * 0.62f, h / 2)
                    lineTo(w, h / 2)
                }
                drawPath(
                    path = path,
                    color = MedicalTeal.copy(alpha = 0.3f),
                    style = Stroke(width = 3.dp.toPx())
                )
            }
        }
    }
}
