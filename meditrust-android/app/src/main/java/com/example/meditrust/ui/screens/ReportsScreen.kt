package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.KeyboardArrowRight
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.navigation.NavController
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportsScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val predictionHistory = healthViewModel.predictionHistory.collectAsState().value
    var selectedReport by remember { mutableStateOf<PredictionResults?>(null) }
    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "Your Health Reports",
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        bottomBar = {
            BottomNavigation(navController = navController, activeRoute = Screen.Reports.route)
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

            Text(
                text = "Access previous assessments and predictions here.",
                fontSize = 13.sp,
                color = SlateMedium,
                modifier = Modifier.padding(bottom = 20.dp)
            )

            if (predictionHistory.isEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 48.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Assignment,
                        contentDescription = "No reports",
                        tint = SlateMedium,
                        modifier = Modifier.size(48.dp)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "No reports available",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                    Text(
                        text = "Take a health assessment to generate your first report.",
                        fontSize = 12.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            } else {
                predictionHistory.forEach { report ->
                    ReportListItem(report) {
                        selectedReport = report
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                }
            }
        }
    }

    // Modal dialog to review report details
    if (selectedReport != null) {
        ReportDetailsDialog(selectedReport!!) {
            selectedReport = null
        }
    }
}

@Composable
fun ReportListItem(
    report: PredictionResults,
    onClick: () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = MedicalTealLight,
                modifier = Modifier.size(40.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = Icons.Default.Assignment,
                        contentDescription = "report icon",
                        tint = MedicalTealDark,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Assessment Report",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = DarkNavy
                )
                Text(
                    text = report.dateGenerated,
                    fontSize = 12.sp,
                    color = SlateMedium,
                    modifier = Modifier.padding(top = 2.dp)
                )
            }

            Icon(
                imageVector = Icons.Default.KeyboardArrowRight,
                contentDescription = "Open",
                tint = SlateMedium
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportDetailsDialog(
    report: PredictionResults,
    onDismiss: () -> Unit
) {
    val avgRisk = (report.diabetes.riskPercentage +
                   report.hypertension.riskPercentage +
                   report.heartDisease.riskPercentage) / 3
    val healthScore = 100 - avgRisk

    Dialog(onDismissRequest = onDismiss) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color.White,
            modifier = Modifier.fillMaxWidth().wrapContentHeight()
        ) {
            Column(modifier = Modifier.padding(24.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Report Summary",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                    IconButton(onClick = onDismiss) {
                        Icon(imageVector = Icons.Default.Close, contentDescription = "Close")
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Date
                Text(
                    text = "Generated on ${report.dateGenerated}",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = SlateMedium
                )

                Spacer(modifier = Modifier.height(16.dp))

                // Health Score Card
                Card(
                    colors = CardDefaults.cardColors(containerColor = MedicalTealLight),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Overall Health Score", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = MedicalTealDark)
                            Text("$healthScore/100", fontSize = 26.sp, fontWeight = FontWeight.ExtraBold, color = DarkNavy)
                        }
                        val status = getHealthStatus(healthScore)
                        StatusBadge(status.label, status.colorBg, status.colorBorder, status.colorText)
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Risk Summaries
                Text(
                    text = "Risk Factors Details",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = DarkNavy,
                    modifier = Modifier.padding(bottom = 10.dp)
                )

                DialogRiskItem("Diabetes Risk", report.diabetes.riskPercentage, report.diabetes.riskLevel)
                Spacer(modifier = Modifier.height(8.dp))
                DialogRiskItem("Hypertension Risk", report.hypertension.riskPercentage, report.hypertension.riskLevel)
                Spacer(modifier = Modifier.height(8.dp))
                DialogRiskItem("Heart Disease Risk", report.heartDisease.riskPercentage, report.heartDisease.riskLevel)

                Spacer(modifier = Modifier.height(20.dp))

                Button(
                    onClick = onDismiss,
                    colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text("Close Report", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun DialogRiskItem(title: String, percentage: Int, level: String) {
    val color = when (level) {
        "High" -> RoseAlert
        "Medium" -> AmberAlert
        else -> EmeraldAlert
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(BackgroundLight, shape = RoundedCornerShape(10.dp))
            .padding(12.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(title, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DarkNavy)
            Text("Risk Level: $level", fontSize = 11.sp, color = color, fontWeight = FontWeight.Bold)
        }
        Text("$percentage%", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold, color = DarkNavy)
    }
}
