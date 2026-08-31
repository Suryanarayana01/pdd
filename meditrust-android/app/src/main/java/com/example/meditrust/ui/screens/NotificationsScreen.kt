package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.BorderStroke
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.DoneAll
import androidx.compose.material.icons.filled.NotificationsOff
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.model.NotificationItem
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationsScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val notifications = healthViewModel.notifications.collectAsState().value

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "Notifications",
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack,
                            contentDescription = "Back",
                            tint = DarkNavy
                        )
                    }
                },
                actions = {
                    if (notifications.isNotEmpty()) {
                        IconButton(onClick = { healthViewModel.markAllNotificationsAsRead() }) {
                            Icon(
                                imageVector = Icons.Default.DoneAll,
                                contentDescription = "Mark all as read",
                                tint = MedicalTeal
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        containerColor = BackgroundLight
    ) { innerPadding ->
        if (notifications.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.NotificationsOff,
                        contentDescription = "No notifications",
                        tint = SlateMedium,
                        modifier = Modifier.size(64.dp)
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "No new notifications",
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "You are all caught up.",
                        fontSize = 13.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(horizontal = 24.dp),
                        style = LocalTextStyle.current.copy(lineHeight = 18.sp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                    )
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(horizontal = 16.dp),
                contentPadding = PaddingValues(vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(notifications, key = { it.id }) { item ->
                    NotificationCard(item = item) {
                        healthViewModel.markNotificationAsRead(item.id)
                    }
                }
            }
        }
    }
}

@Composable
fun NotificationCard(
    item: NotificationItem,
    onMarkRead: () -> Unit
) {
    val badgeColor = when (item.type) {
        "Login" -> Color(0xFFE0E7FF)
        "Assessment" -> Color(0xFFE6FFFA)
        "Prediction" -> Color(0xFFF3E8FF)
        "Recommendation" -> Color(0xFFFEF3C7)
        "PasswordReset" -> Color(0xFFFEE2E2)
        "Reminder" -> Color(0xFFECFDF5)
        "Emergency" -> Color(0xFFFFE4E6)
        "Feedback" -> Color(0xFFFCE7F3)
        else -> Color(0xFFF1F5F9)
    }
    val contentColor = when (item.type) {
        "Login" -> Color(0xFF4F46E5)
        "Assessment" -> Color(0xFF0D9488)
        "Prediction" -> Color(0xFF7C3AED)
        "Recommendation" -> Color(0xFFD97706)
        "PasswordReset" -> Color(0xFFE11D48)
        "Reminder" -> Color(0xFF059669)
        "Emergency" -> Color(0xFFDC2626)
        "Feedback" -> Color(0xFFDB2777)
        else -> Color(0xFF475569)
    }
    val icon = when (item.type) {
        "Login" -> Icons.Default.Lock
        "Assessment" -> Icons.Default.CheckCircle
        "Prediction" -> Icons.Default.Info
        "Recommendation" -> Icons.Default.Info
        "PasswordReset" -> Icons.Default.Lock
        "Reminder" -> Icons.Default.Notifications
        "Emergency" -> Icons.Default.Warning
        "Feedback" -> Icons.Default.Star
        else -> Icons.Default.Notifications
    }

    val cardBg = if (item.isRead) Color.White else Color(0xFFF8FAFC)
    val cardBorder = if (item.isRead) null else BorderStroke(1.dp, contentColor.copy(alpha = 0.3f))

    Card(
        colors = CardDefaults.cardColors(containerColor = cardBg),
        shape = RoundedCornerShape(14.dp),
        border = cardBorder,
        elevation = CardDefaults.cardElevation(defaultElevation = if (item.isRead) 1.dp else 3.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { if (!item.isRead) onMarkRead() }
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Icon Badge
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(badgeColor, shape = RoundedCornerShape(10.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = item.type,
                    tint = contentColor,
                    modifier = Modifier.size(20.dp)
                )
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = item.title,
                            fontWeight = if (item.isRead) FontWeight.Bold else FontWeight.ExtraBold,
                            fontSize = 14.sp,
                            color = DarkNavy,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        if (!item.isRead) {
                            Spacer(modifier = Modifier.width(6.dp))
                            Box(
                                modifier = Modifier
                                    .size(6.dp)
                                    .background(Color(0xFFEF4444), shape = CircleShape)
                            )
                        }
                    }
                    Text(
                        text = item.timestamp,
                        fontSize = 11.sp,
                        color = SlateMedium,
                        fontWeight = FontWeight.Medium
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))

                Text(
                    text = item.message,
                    fontSize = 12.sp,
                    color = if (item.isRead) SlateMedium else DarkNavy.copy(alpha = 0.9f),
                    style = LocalTextStyle.current.copy(lineHeight = 16.sp)
                )

                if (!item.isRead) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Tap to mark as read",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = MedicalTeal
                    )
                }
            }
        }
    }
}
