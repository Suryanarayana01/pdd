package com.example.meditrust.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.DarkNavy
import com.example.meditrust.ui.theme.MedicalTeal
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel

import androidx.compose.runtime.collectAsState
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.SmartToy
import com.example.meditrust.ui.theme.RoseAlert

@Composable
fun MedicalLogo(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.size(32.dp)) {
        val width = size.width
        val height = size.height

        // 1. Draw Heart Path (filled with a gradient of teal/green/blue/pink)
        val heartPath = Path().apply {
            moveTo(width / 2, height * 0.28f)
            // Left curve
            cubicTo(
                width * 0.1f, height * 0.08f,
                width * 0.0f, height * 0.48f,
                width / 2, height * 0.88f
            )
            // Right curve
            cubicTo(
                width * 1.0f, height * 0.48f,
                width * 0.9f, height * 0.08f,
                width / 2, height * 0.28f
            )
        }

        val gradient = Brush.linearGradient(
            colors = listOf(
                Color(0xFF0EA5E9), // Blue
                Color(0xFF14B8A6), // Teal
                Color(0xFF10B981), // Green
                Color(0xFFF43F5E)  // Pink
            ),
            start = Offset(0f, 0f),
            end = Offset(width, height)
        )

        drawPath(path = heartPath, brush = gradient)

        // 2. Draw white ECG Line running through the middle of the heart
        val ecgPath = Path().apply {
            moveTo(width * 0.12f, height * 0.52f)
            lineTo(width * 0.32f, height * 0.52f)
            lineTo(width * 0.38f, height * 0.28f)
            lineTo(width * 0.48f, height * 0.76f)
            lineTo(width * 0.58f, height * 0.42f)
            lineTo(width * 0.65f, height * 0.52f)
            lineTo(width * 0.88f, height * 0.52f)
        }

        drawPath(
            path = ecgPath,
            color = Color.White,
            style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
        )

        // 3. Draw a small white-outlined red/pink medical cross on the upper-right area
        val crossSize = width * 0.22f
        val cx = width * 0.8f
        val cy = height * 0.32f

        drawCircle(
            color = Color.White,
            radius = crossSize * 0.8f,
            center = Offset(cx, cy)
        )

        val crossPath = Path().apply {
            // Horizontal bar
            moveTo(cx - crossSize * 0.5f, cy - crossSize * 0.15f)
            lineTo(cx + crossSize * 0.5f, cy - crossSize * 0.15f)
            lineTo(cx + crossSize * 0.5f, cy + crossSize * 0.15f)
            lineTo(cx - crossSize * 0.5f, cy + crossSize * 0.15f)
            close()

            // Vertical bar
            moveTo(cx - crossSize * 0.15f, cy - crossSize * 0.5f)
            lineTo(cx + crossSize * 0.15f, cy - crossSize * 0.5f)
            lineTo(cx + crossSize * 0.15f, cy + crossSize * 0.5f)
            lineTo(cx - crossSize * 0.15f, cy + crossSize * 0.5f)
            close()
        }
        drawPath(path = crossPath, color = Color(0xFFF43F5E))
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MediTrustHeader(
    navController: NavController,
    authViewModel: AuthViewModel,
    healthViewModel: HealthViewModel
) {
    val notifications = healthViewModel.notifications.collectAsState().value
    val unreadCount = notifications.count { !it.isRead }

    TopAppBar(
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically
            ) {
                MedicalLogo()
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = "MindTrack AI",
                    fontWeight = FontWeight.ExtraBold,
                    color = DarkNavy,
                    fontSize = 22.sp
                )
            }
        },
        actions = {
            IconButton(
                onClick = {
                    navController.navigate(Screen.AIHealthAssistant.route) {
                        launchSingleTop = true
                    }
                }
            ) {
                Icon(
                    imageVector = Icons.Default.SmartToy,
                    contentDescription = "AI Bot",
                    tint = MedicalTeal
                )
            }

            IconButton(
                onClick = { navController.navigate(Screen.Notifications.route) }
            ) {
                BadgedBox(
                    badge = {
                        if (unreadCount > 0) {
                            Badge(
                                containerColor = RoseAlert,
                                contentColor = Color.White
                            ) {
                                Text("$unreadCount")
                            }
                        }
                    }
                ) {
                    Icon(
                        imageVector = Icons.Default.Notifications,
                        contentDescription = "Notifications",
                        tint = MedicalTeal
                    )
                }
            }

            IconButton(
                onClick = {
                    authViewModel.logout()
                    healthViewModel.clearUserData()
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0) { inclusive = true }
                    }
                }
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ExitToApp,
                    contentDescription = "Logout",
                    tint = MedicalTeal
                )
            }
        },
        colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
    )
}
