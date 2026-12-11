package com.example.meditrust.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Assignment
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.nativeCanvas
import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.components.MediTrustHeader
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    navController: NavController,
    authViewModel: AuthViewModel,
    healthViewModel: HealthViewModel
) {
    val loggedInUser = authViewModel.loggedInUser.collectAsState().value
    val assessmentData = healthViewModel.assessmentData.collectAsState().value
    val predictionResults = healthViewModel.predictionResults.collectAsState().value
    val predictionHistory = healthViewModel.predictionHistory.collectAsState().value
    val cloudSyncStatus = healthViewModel.cloudSyncStatus.collectAsState().value

    // Calculate metrics across all evaluated conditions
    val allEntries = if (predictionResults != null) {
        com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(predictionResults, assessmentData)
    } else null

    val avgRisk = if (allEntries != null) {
        allEntries.sumOf { it.second.riskPercentage } / allEntries.size
    } else {
        null
    }

    val healthScore = if (avgRisk != null) 100 - avgRisk else null

    val highRisks = if (allEntries != null) {
        allEntries.count { it.second.riskLevel == "High" }
    } else {
        null
    }

    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            MediTrustHeader(
                navController = navController,
                authViewModel = authViewModel,
                healthViewModel = healthViewModel
            )
        },
        bottomBar = {
            BottomNavigation(navController = navController, activeRoute = Screen.Dashboard.route)
        },
        floatingActionButton = {
            ExtendedFloatingActionButton(
                onClick = { navController.navigate(Screen.AIHealthAssistant.route) },
                containerColor = MedicalTeal,
                contentColor = Color.White,
                icon = {
                    Icon(
                        imageVector = Icons.Default.SmartToy,
                        contentDescription = "AI Bot"
                    )
                },
                text = {
                    Text(
                        text = "AI Bot",
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                }
            )
        },
        containerColor = BackgroundLight
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 16.dp)
                .verticalScroll(scrollState)
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            // Greeting + Profile Shortcut
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Welcome back, ${loggedInUser?.name ?: "User"}!",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = DarkNavy
                    )
                    Text(
                        text = "Here is your health overview based on your latest data.",
                        fontSize = 13.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(top = 2.dp)
                    )
                }
                IconButton(
                    onClick = { navController.navigate(Screen.Profile.route) }
                ) {
                    Surface(
                        color = MedicalTealLight,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.size(38.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Default.Person,
                                contentDescription = "Profile",
                                tint = MedicalTealDark,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // 4 Core Module Quick Action Grid Card
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    QuickActionGridItem(
                        title = "Health Check",
                        icon = Icons.Default.PlayArrow,
                        iconColor = MedicalTeal,
                        iconBg = MedicalTealLight,
                        modifier = Modifier.weight(1f)
                    ) {
                        navController.navigate(Screen.HealthAssessment.route)
                    }
                    QuickActionGridItem(
                        title = "Past Records",
                        icon = Icons.Default.History,
                        iconColor = AmberAlert,
                        iconBg = AmberAlertBg,
                        modifier = Modifier.weight(1f)
                    ) {
                        navController.navigate(Screen.HealthHistory.route)
                    }
                    QuickActionGridItem(
                        title = "AI Predict",
                        icon = Icons.Default.Favorite,
                        iconColor = PrimaryBlue,
                        iconBg = PrimaryBlueLight,
                        modifier = Modifier.weight(1f)
                    ) {
                        navController.navigate(Screen.AIHost.route)
                    }
                    QuickActionGridItem(
                        title = "Reports",
                        icon = Icons.Default.Assessment,
                        iconColor = RoseAlert,
                        iconBg = RoseAlertBg,
                        modifier = Modifier.weight(1f)
                    ) {
                        navController.navigate(Screen.Reports.route)
                    }
                }
            }

            // MindTrack Real-Time Mental Wellness & Mood Snapshot Card
            val mentalEval = assessmentData?.let { com.example.meditrust.utils.ClinicalEvaluation.evaluateMentalWellness(it) }
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDFA)),
                shape = RoundedCornerShape(16.dp),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF99F6E4)),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 16.dp)
                    .clickable { navController.navigate(Screen.HealthAssessment.route) }
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Real-Time Mood & Mental Wellness",
                            fontWeight = FontWeight.Bold,
                            fontSize = 14.sp,
                            color = DarkNavy
                        )
                        Surface(
                            color = Color.White,
                            shape = RoundedCornerShape(999.dp)
                        ) {
                            Text(
                                text = if (mentalEval != null) "Wellness ${mentalEval.overallWellnessScore}/100" else "Check-In",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = MedicalTealDark,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = if (assessmentData != null) {
                            "Mood: ${assessmentData.moodState}  •  Stress: ${assessmentData.stressLevel}/10  •  Sleep: ${assessmentData.sleepHours}h (${assessmentData.sleepQuality})"
                        } else {
                            "Log your real-time mood, stress, sleep, and behavioral cues in Health Check."
                        },
                        fontSize = 12.sp,
                        color = SlateDark
                    )
                }
            }

            // Check if user needs to complete assessment
            if (cloudSyncStatus == "db-not-created") {
                Card(
                    colors = CardDefaults.cardColors(containerColor = AmberAlertBg),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = "Cloud Sync Waiting on Supabase Setup",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = DarkNavy
                        )
                        Text(
                            text = "Supabase tables (profiles / assessments) are not reachable yet. Verify SQL schema and internet connection to sync across Web & Mobile.",
                            fontSize = 11.sp,
                            color = SlateDark,
                            modifier = Modifier.padding(top = 4.dp, bottom = 8.dp)
                        )
                        TextButton(
                            onClick = { healthViewModel.loadUserData() },
                            contentPadding = PaddingValues(horizontal = 0.dp, vertical = 0.dp)
                        ) {
                            Text("Retry Cloud Sync", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = MedicalTealDark)
                        }
                    }
                }
            }

            // Interactive 4-4-4-4 Guided Box Breathing Widget (MindTrack Calm)
            var breathingActive by remember { mutableStateOf(false) }
            var breathSeconds by remember { mutableStateOf(0) }
            LaunchedEffect(breathingActive) {
                while (breathingActive) {
                    kotlinx.coroutines.delay(1000L)
                    breathSeconds = (breathSeconds + 1) % 16
                }
            }
            val breathPhaseIdx = breathSeconds / 4
            val breathLabels = listOf("Inhale Slowly", "Hold Gently", "Exhale Slowly", "Rest & Reset")
            val breathCountdown = 4 - (breathSeconds % 4)
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFE0E7FF)),
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Guided Box Breathing (4-4-4-4)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 14.sp,
                                color = DarkNavy
                            )
                            Text(
                                text = if (breathingActive) "${breathLabels[breathPhaseIdx]} • ${breathCountdown}s remaining" else "Tap Start to calm stress in 1 minute",
                                fontSize = 11.5.sp,
                                color = if (breathingActive) Color(0xFF4F46E5) else SlateMedium,
                                fontWeight = if (breathingActive) FontWeight.Bold else FontWeight.Normal
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Button(
                                onClick = { breathingActive = !breathingActive },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF4F46E5)),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.height(34.dp)
                            ) {
                                Text(
                                    text = if (breathingActive) "Pause" else "Start",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                            }
                            if (breathSeconds > 0 || breathingActive) {
                                TextButton(
                                    onClick = {
                                        breathingActive = false
                                        breathSeconds = 0
                                    },
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp)
                                ) {
                                    Text("Reset", fontSize = 11.5.sp, color = SlateMedium, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    LinearProgressIndicator(
                        progress = { if (breathingActive) (5 - breathCountdown) / 4f else 0.25f },
                        color = Color(0xFF4F46E5),
                        trackColor = Color(0xFFEEF2FF),
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                    )
                }
            }

            if (assessmentData == null) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MedicalTealLight),
                    shape = RoundedCornerShape(16.dp),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                    modifier = Modifier.fillMaxWidth().padding(bottom = 20.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(64.dp)
                                .background(Color.White, shape = RoundedCornerShape(14.dp)),
                            contentAlignment = Alignment.Center
                        ) {
                            Box(modifier = Modifier.size(48.dp)) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.Assignment,
                                    contentDescription = null,
                                    tint = PrimaryBlue,
                                    modifier = Modifier.size(38.dp).align(Alignment.TopStart)
                                )
                                Icon(
                                    imageVector = Icons.Default.Favorite,
                                    contentDescription = null,
                                    tint = Color(0xFFF43F5E),
                                    modifier = Modifier.size(18.dp).align(Alignment.BottomEnd)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.width(16.dp))

                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "No Health Data Available",
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp,
                                color = MedicalTealDark
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Please complete a health assessment to receive risk analyses, trends and personalized insights.",
                                fontSize = 12.sp,
                                color = DarkNavy.copy(alpha = 0.8f)
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            Button(
                                onClick = { navController.navigate(Screen.HealthAssessment.route) },
                                colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp)
                            ) {
                                Text("Take Health Assessment", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            // Metrics Cards Layout (2x2 Grid)
            Row(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.weight(1f)) {
                    MetricCard(
                        title = "Overall Health Score",
                        value = if (healthScore != null) "$healthScore" else "No data",
                        subvalue = if (healthScore != null) "/100" else "",
                        icon = Icons.Default.Favorite,
                        iconColor = MedicalTeal,
                        iconBg = MedicalTealLight,
                        footer = {
                            if (healthScore != null) {
                                val status = getHealthStatus(healthScore)
                                StatusBadge(status.label, status.colorBg, status.colorBorder, status.colorText)
                            }
                        }
                    )
                }
                Spacer(modifier = Modifier.width(12.dp))
                Box(modifier = Modifier.weight(1f)) {
                    MetricCard(
                        title = "Heart Rate Avg",
                        value = if (assessmentData != null) "${assessmentData.heartRate}" else "No data",
                        subvalue = if (assessmentData != null) " bpm" else "",
                        icon = Icons.Default.FavoriteBorder,
                        iconColor = Color(0xFFF43F5E),
                        iconBg = Color(0xFFFFE4E6),
                        footer = {
                            if (assessmentData != null) {
                                Text("Resting heart rate", fontSize = 11.sp, color = SlateMedium, fontWeight = FontWeight.Medium)
                            }
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.weight(1f)) {
                    MetricCard(
                        title = "Risk Alerts",
                        value = if (highRisks != null) "$highRisks" else "No data",
                        subvalue = "",
                        icon = Icons.Default.Warning,
                        iconColor = AmberAlert,
                        iconBg = AmberAlertBg,
                        footer = {
                            if (highRisks != null) {
                                if (highRisks > 0) {
                                    StatusBadge("Action Required", RoseAlertBg, RoseAlertBorder, RoseAlert)
                                } else {
                                    StatusBadge("Vitals Stable", Color(0xFFF1F5F9), SlateLight, SlateMedium)
                                }
                            }
                        }
                    )
                }
                Spacer(modifier = Modifier.width(12.dp))
                Box(modifier = Modifier.weight(1f)) {
                    MetricCard(
                        title = "Activity Level",
                        value = if (assessmentData != null) assessmentData.exerciseFrequency else "No data",
                        subvalue = "",
                        icon = Icons.Default.TrendingUp,
                        iconColor = PrimaryBlue,
                        iconBg = PrimaryBlueLight,
                        footer = {
                            if (assessmentData != null) {
                                Text("Exercise frequency", fontSize = 11.sp, color = SlateMedium, fontWeight = FontWeight.Medium)
                            }
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Trend Card
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 20.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Health Score Trend",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                     if (predictionHistory.isEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(160.dp)
                                .background(Color(0xFFF8FAFC), shape = RoundedCornerShape(12.dp))
                                .padding(16.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.ShowChart,
                                contentDescription = "Trend",
                                tint = SlateMedium,
                                modifier = Modifier.size(36.dp)
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "No health assessment data yet.",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = DarkNavy,
                                textAlign = TextAlign.Center
                            )
                        }
                    } else {
                        // Custom ECG-like trend line
                        // Sort chronologically (oldest first)
                        val historyScores = predictionHistory.reversed().map { p ->
                            val entries = com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(p)
                            val avg = entries.sumOf { it.second.riskPercentage } / entries.size
                            100 - avg
                        }
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(180.dp)
                                .background(Color(0xFFF8FAFC), shape = RoundedCornerShape(12.dp))
                        ) {
                            Canvas(modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 16.dp)) {
                                val w = size.width
                                val h = size.height

                                // Setup Android paints for drawing labels
                                val textPaint = android.graphics.Paint().apply {
                                    color = android.graphics.Color.parseColor("#0F172A") // DarkNavy
                                    textSize = 10.dp.toPx()
                                    textAlign = Paint.Align.CENTER
                                    typeface = Typeface.DEFAULT_BOLD
                                }

                                val datePaint = android.graphics.Paint().apply {
                                    color = android.graphics.Color.parseColor("#64748B") // SlateMedium
                                    textSize = 9.dp.toPx()
                                    textAlign = Paint.Align.CENTER
                                }

                                val topPadding = 12.dp.toPx()
                                val bottomPadding = 20.dp.toPx()
                                val usableHeight = h - topPadding - bottomPadding

                                if (historyScores.size == 1) {
                                    val score = historyScores[0]
                                    val date = predictionHistory[0].dateGenerated ?: ""
                                    val px = w / 2
                                    val py = topPadding + usableHeight / 2

                                    // Draw single point
                                    drawCircle(
                                        color = MedicalTeal,
                                        radius = 6.dp.toPx(),
                                        center = Offset(px, py)
                                    )

                                    // Draw score above dot
                                    drawContext.canvas.nativeCanvas.drawText(
                                        "$score/100",
                                        px,
                                        py - 10.dp.toPx(),
                                        textPaint
                                    )

                                    // Draw date below dot on the X axis
                                    drawContext.canvas.nativeCanvas.drawText(
                                        date,
                                        px,
                                        h - 2.dp.toPx(),
                                        datePaint
                                    )
                                } else {
                                    val pointsCount = historyScores.size
                                    val startX = 24.dp.toPx()
                                    val endX = w - 24.dp.toPx()
                                    val dx = (endX - startX) / (pointsCount - 1)
                                    val path = Path()
                                    
                                    // First build path for line chart
                                    historyScores.forEachIndexed { index, score ->
                                        val py = topPadding + usableHeight - ((score / 100f) * usableHeight)
                                        val px = startX + index * dx
                                        if (index == 0) {
                                            path.moveTo(px, py)
                                        } else {
                                            path.lineTo(px, py)
                                        }
                                    }

                                    // Draw connecting line
                                    drawPath(
                                        path = path,
                                        color = MedicalTeal,
                                        style = Stroke(width = 3.dp.toPx())
                                    )

                                    // Draw circles and text labels
                                    predictionHistory.reversed().forEachIndexed { index, p ->
                                        val score = historyScores[index]
                                        val date = p.dateGenerated ?: ""
                                        val py = topPadding + usableHeight - ((score / 100f) * usableHeight)
                                        val px = startX + index * dx

                                        drawCircle(
                                            color = MedicalTeal,
                                            radius = 4.dp.toPx(),
                                            center = Offset(px, py)
                                        )

                                        // Draw score value above dot
                                        drawContext.canvas.nativeCanvas.drawText(
                                            score.toString(),
                                            px,
                                            py - 8.dp.toPx(),
                                            textPaint
                                        )

                                        // Draw date label at bottom
                                        drawContext.canvas.nativeCanvas.drawText(
                                            date,
                                            px,
                                            h - 2.dp.toPx(),
                                            datePaint
                                        )
                                    }
                                }
                            }
                        }
                        if (predictionHistory.size == 1) {
                            Spacer(modifier = Modifier.height(12.dp))
                            Text(
                                text = "Complete another assessment in the future to start tracking your health score trend over time.",
                                fontSize = 12.sp,
                                color = MedicalTeal,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }
            }

            // AI Insights
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 20.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Recent AI Insights",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    if (predictionResults == null) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Info,
                                contentDescription = "Insights",
                                tint = SlateMedium,
                                modifier = Modifier.size(36.dp)
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "No recent insights",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = DarkNavy,
                                textAlign = TextAlign.Center
                            )
                            Text(
                                text = "Complete an assessment to get personalized AI feedback.",
                                fontSize = 11.sp,
                                color = SlateMedium,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(top = 2.dp)
                            )
                        }
                    } else if (allEntries != null) {
                        allEntries.forEachIndexed { idx, (label, pred) ->
                            val tint = when {
                                pred.riskLevel == "High" -> Color(0xFFF43F5E)
                                pred.riskLevel == "Medium" -> AmberAlert
                                else -> MedicalTeal
                            }
                            val bg = when {
                                pred.riskLevel == "High" -> Color(0xFFFFE4E6)
                                pred.riskLevel == "Medium" -> AmberAlertBg
                                else -> MedicalTealLight
                            }
                            InsightItem("$label (${pred.riskPercentage}%)", pred.primaryInsight, tint, bg)
                            if (idx < allEntries.lastIndex) {
                                Spacer(modifier = Modifier.height(8.dp))
                            }
                        }
                    }
                }
            }

            // Previous Assessments Section (Core Flow Option)
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 20.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Previous Assessments",
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = DarkNavy
                        )
                        TextButton(onClick = { navController.navigate(Screen.HealthHistory.route) }) {
                            Text("View All (${predictionHistory.size})", color = MedicalTeal, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    if (predictionHistory.isEmpty()) {
                        Text(
                            text = "No previous assessments completed yet. Complete an assessment to track your predictive records.",
                            fontSize = 12.sp,
                            color = SlateMedium,
                            modifier = Modifier.padding(vertical = 8.dp)
                        )
                    } else {
                        predictionHistory.take(3).forEach { report ->
                            ReportListItem(report = report) {
                                navController.navigate(Screen.HealthHistory.route)
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                    }
                }
            }

            // Academic Disclaimer Banner
            Surface(
                color = AmberAlertBg,
                shape = RoundedCornerShape(12.dp),
                border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(AmberAlertBorder)),
                modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp)
            ) {
                Text(
                    text = "Academic Evaluation Note: MediTrust AI provides educational AI risk estimates based on clinical research metrics. Predictions do not constitute medical diagnoses. Always consult a certified healthcare professional.",
                    fontSize = 11.sp,
                    color = DarkNavy,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    subvalue: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconColor: Color,
    iconBg: Color,
    footer: @Composable () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 6.dp),
        modifier = Modifier
            .fillMaxWidth()
            .height(140.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column(modifier = Modifier.weight(1f).padding(end = 4.dp)) {
                    Text(
                        text = title,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateMedium,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text(
                            text = value,
                            fontSize = if (value.length > 8) 18.sp else 24.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = DarkNavy,
                            maxLines = 2,
                            overflow = TextOverflow.Clip,
                            modifier = Modifier.weight(1f, fill = false)
                        )
                        if (subvalue.isNotEmpty()) {
                            Text(
                                text = subvalue,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = SlateMedium,
                                modifier = Modifier.padding(bottom = 2.dp)
                            )
                        }
                    }
                }
                
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = iconBg,
                    modifier = Modifier.size(36.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = icon,
                            contentDescription = title,
                            tint = iconColor,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }
            
            Box(modifier = Modifier.fillMaxWidth()) {
                footer()
            }
        }
    }
}

@Composable
fun StatusBadge(
    text: String,
    colorBg: Color,
    colorBorder: Color,
    colorText: Color
) {
    Surface(
        color = colorBg,
        border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(colorBorder)),
        shape = RoundedCornerShape(8.dp)
    ) {
        Text(
            text = text,
            color = colorText,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
        )
    }
}

@Composable
fun InsightItem(
    title: String,
    desc: String,
    iconColor: Color,
    iconBg: Color
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFFF8FAFC), shape = RoundedCornerShape(12.dp))
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Surface(
            shape = RoundedCornerShape(8.dp),
            color = iconBg,
            modifier = Modifier.size(32.dp)
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(
                    imageVector = Icons.Default.Info,
                    contentDescription = "info",
                    tint = iconColor,
                    modifier = Modifier.size(16.dp)
                )
            }
        }
        Spacer(modifier = Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = DarkNavy
            )
            Text(
                text = desc,
                fontSize = 11.sp,
                color = SlateMedium,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun BottomNavigation(
    navController: NavController,
    activeRoute: String
) {
    NavigationBar(
        containerColor = Color.White,
        tonalElevation = 8.dp
    ) {
        NavigationBarItem(
            selected = activeRoute == Screen.Dashboard.route,
            onClick = {
                if (activeRoute != Screen.Dashboard.route) {
                    navController.navigate(Screen.Dashboard.route) {
                        popUpTo(Screen.Dashboard.route) { inclusive = true }
                    }
                }
            },
            icon = { Icon(Icons.Default.Home, contentDescription = "Dashboard") },
            label = { Text("Dashboard", fontSize = 10.sp) },
            colors = NavigationBarItemDefaults.colors(
                selectedIconColor = MedicalTeal,
                selectedTextColor = MedicalTeal,
                unselectedIconColor = SlateMedium,
                unselectedTextColor = SlateMedium,
                indicatorColor = MedicalTealLight
            )
        )
        NavigationBarItem(
            selected = activeRoute == Screen.HealthAssessment.route,
            onClick = {
                if (activeRoute != Screen.HealthAssessment.route) {
                    navController.navigate(Screen.HealthAssessment.route)
                }
            },
            icon = { Icon(Icons.Default.PlayArrow, contentDescription = "Health Check") },
            label = { Text("Health Check", fontSize = 10.sp) },
            colors = NavigationBarItemDefaults.colors(
                selectedIconColor = MedicalTeal,
                selectedTextColor = MedicalTeal,
                unselectedIconColor = SlateMedium,
                unselectedTextColor = SlateMedium,
                indicatorColor = MedicalTealLight
            )
        )
        NavigationBarItem(
            selected = activeRoute == Screen.AIHost.route,
            onClick = {
                if (activeRoute != Screen.AIHost.route) {
                    navController.navigate(Screen.AIHost.route)
                }
            },
            icon = { Icon(Icons.Default.Favorite, contentDescription = "AI Prediction") },
            label = { Text("AI Prediction", fontSize = 10.sp) },
            colors = NavigationBarItemDefaults.colors(
                selectedIconColor = MedicalTeal,
                selectedTextColor = MedicalTeal,
                unselectedIconColor = SlateMedium,
                unselectedTextColor = SlateMedium,
                indicatorColor = MedicalTealLight
            )
        )
        NavigationBarItem(
            selected = activeRoute == Screen.Reports.route,
            onClick = {
                if (activeRoute != Screen.Reports.route) {
                    navController.navigate(Screen.Reports.route)
                }
            },
            icon = { Icon(Icons.Default.Assessment, contentDescription = "Reports") },
            label = { Text("Reports", fontSize = 10.sp) },
            colors = NavigationBarItemDefaults.colors(
                selectedIconColor = MedicalTeal,
                selectedTextColor = MedicalTeal,
                unselectedIconColor = SlateMedium,
                unselectedTextColor = SlateMedium,
                indicatorColor = MedicalTealLight
            )
        )
    }
}

data class HealthStatus(
    val label: String,
    val colorBg: Color,
    val colorBorder: Color,
    val colorText: Color
)

fun getHealthStatus(score: Int): HealthStatus {
    return when {
        score >= 90 -> HealthStatus("Excellent", MedicalTealLight, MedicalTeal, MedicalTealDark)
        score >= 80 -> HealthStatus("Good", EmeraldAlertBg, EmeraldAlertBorder, EmeraldAlert)
        score >= 70 -> HealthStatus("Fair", AmberAlertBg, AmberAlertBorder, AmberAlert)
        else -> HealthStatus("Needs Attention", RoseAlertBg, RoseAlertBorder, RoseAlert)
    }
}

@Composable
fun QuickActionGridItem(
    title: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconColor: Color,
    iconBg: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .clickable { onClick() }
            .padding(vertical = 6.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(12.dp),
            color = iconBg,
            modifier = Modifier.size(44.dp)
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(
                    imageVector = icon,
                    contentDescription = title,
                    tint = iconColor,
                    modifier = Modifier.size(22.dp)
                )
            }
        }
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = title,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = DarkNavy,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}
