package com.example.meditrust.ui.screens

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.model.RiskPrediction
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AIHostScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val context = LocalContext.current
    val predictionResults = healthViewModel.predictionResults.collectAsState().value
    val predictionHistory = healthViewModel.predictionHistory.collectAsState().value
    val assessmentData = healthViewModel.assessmentData.collectAsState().value
    val isGenerating = healthViewModel.isGeneratingPrediction.collectAsState().value

    val effectiveResults = predictionResults ?: predictionHistory.firstOrNull()
    var selectedTab by remember { mutableStateOf(0) }
    var lastExport by remember { mutableStateOf<PdfExportResult?>(null) }
    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "AI Prediction Results",
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                },
                navigationIcon = {
                    IconButton(onClick = {
                        navController.navigate(Screen.Dashboard.route) {
                            popUpTo(Screen.Dashboard.route) { inclusive = false }
                        }
                    }) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = DarkNavy
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        bottomBar = {
            BottomNavigation(navController = navController, activeRoute = Screen.AIHost.route)
        },
        containerColor = BackgroundLight
    ) { innerPadding ->
        when {
            isGenerating && effectiveResults == null -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                        .padding(24.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        shape = RoundedCornerShape(20.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(32.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            CircularProgressIndicator(color = MedicalTeal)
                            Spacer(modifier = Modifier.height(16.dp))
                            Text(
                                text = "Generating AI Risk Predictions...",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold,
                                color = DarkNavy
                            )
                            Text(
                                text = "Analyzing your vitals, lifestyle inputs, and symptoms across Diabetes, Hypertension, and Heart Disease.",
                                fontSize = 13.sp,
                                color = SlateMedium,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(top = 6.dp)
                            )
                        }
                    }
                }
            }

            effectiveResults == null -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                        .padding(20.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        shape = RoundedCornerShape(20.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(28.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Surface(
                                color = MedicalTealLight,
                                shape = RoundedCornerShape(16.dp),
                                modifier = Modifier.size(64.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        imageVector = Icons.Default.Psychology,
                                        contentDescription = "AI Predictions",
                                        tint = MedicalTealDark,
                                        modifier = Modifier.size(34.dp)
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.height(16.dp))
                            Text(
                                text = "No AI Prediction Results Yet",
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = DarkNavy,
                                textAlign = TextAlign.Center
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "Complete a quick health assessment with your vitals and symptoms to view Diabetes, Hypertension, and Heart Disease risk predictions and Explainable AI insights.",
                                fontSize = 13.sp,
                                color = SlateMedium,
                                textAlign = TextAlign.Center,
                                lineHeight = 19.sp
                            )
                            Spacer(modifier = Modifier.height(22.dp))
                            Button(
                                onClick = { navController.navigate(Screen.HealthAssessment.route) },
                                colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(48.dp)
                            ) {
                                Icon(Icons.Default.AddCircleOutline, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Take Health Assessment",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                            }
                        }
                    }
                }
            }

            else -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding)
                ) {
                    TabRow(
                        selectedTabIndex = selectedTab,
                        containerColor = Color.White,
                        contentColor = MedicalTeal,
                        indicator = { tabPositions ->
                            TabRowDefaults.SecondaryIndicator(
                                modifier = Modifier.tabIndicatorOffset(tabPositions[selectedTab]),
                                color = MedicalTeal
                            )
                        }
                    ) {
                        Tab(
                            selected = selectedTab == 0,
                            onClick = { selectedTab = 0 },
                            text = { Text("AI Predictions", fontWeight = FontWeight.Bold) }
                        )
                        Tab(
                            selected = selectedTab == 1,
                            onClick = { selectedTab = 1 },
                            text = { Text("Explainable AI", fontWeight = FontWeight.Bold) }
                        )
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(16.dp)
                            .verticalScroll(scrollState)
                    ) {
                        if (selectedTab == 0) {
                            PredictionsTabContent(
                                results = effectiveResults,
                                assessmentData = assessmentData,
                                exportedPdf = lastExport,
                                onDownloadPdf = {
                                    val exported = exportPdfToDownloads(context, effectiveResults, assessmentData)
                                    if (exported != null) {
                                        lastExport = exported
                                        healthViewModel.recordReportExport(effectiveResults.dateGenerated, "MediTrust_AI_Report.pdf")
                                        Toast.makeText(context, "Saved to ${exported.locationLabel}", Toast.LENGTH_LONG).show()
                                    } else {
                                        Toast.makeText(context, "Could not generate PDF", Toast.LENGTH_SHORT).show()
                                    }
                                },
                                onOpenPdf = { uri -> openPdfUri(context, uri) },
                                onExplainClick = { selectedTab = 1 }
                            )
                        } else {
                            ExplainableTabContent(effectiveResults, predictionHistory)
                        }
                        Spacer(modifier = Modifier.height(24.dp))
                    }
                }
            }
        }
    }
}

@Composable
fun PredictionsTabContent(
    results: PredictionResults,
    assessmentData: AssessmentData? = null,
    exportedPdf: PdfExportResult? = null,
    onDownloadPdf: () -> Unit = {},
    onOpenPdf: (android.net.Uri) -> Unit = {},
    onExplainClick: () -> Unit = {}
) {
    val allConditions = com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(results, assessmentData)
    val avgRisk = allConditions.sumOf { it.second.riskPercentage } / allConditions.size
    val wellnessScore = (100 - avgRisk).coerceIn(0, 100)
    val emergencyEval = assessmentData?.let { com.example.meditrust.utils.ClinicalEvaluation.evaluateEmergencyRedFlags(it) }
    val vitalEval = assessmentData?.let { com.example.meditrust.utils.ClinicalEvaluation.buildVitalInterpretations(it) }

    Column {
        if (emergencyEval?.isEmergency == true) {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFFDC2626)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "URGENT WARNING — CALL ${emergencyEval.emergencyNumber} (INDIA)",
                        color = Color.White,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = emergencyEval.message,
                        color = Color.White.copy(alpha = 0.95f),
                        fontSize = 11.5.sp,
                        lineHeight = 16.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    emergencyEval.alerts.forEach { alert ->
                        Text(
                            text = "• $alert",
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                    if (!emergencyEval.mentalHealthHelpline.isNullOrBlank()) {
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "24/7 Tele-MANAS Helpline (India): ${emergencyEval.mentalHealthHelpline} / 1800-891-4416",
                            color = Color(0xFFFEF08A),
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                }
            }
        }
        // Overview Hero Card
        Card(
            colors = CardDefaults.cardColors(containerColor = DarkNavy),
            shape = RoundedCornerShape(18.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Predictive Risk Summary",
                            color = Color.White,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            text = "Generated on ${results.dateGenerated}",
                            color = Color.White.copy(alpha = 0.72f),
                            fontSize = 12.sp,
                            modifier = Modifier.padding(top = 2.dp)
                        )
                    }
                    Surface(
                        color = MedicalTeal.copy(alpha = 0.22f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Column(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "$wellnessScore%",
                                color = Color(0xFF5EEAD4),
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Text(
                                text = "Wellness",
                                color = Color.White.copy(alpha = 0.8f),
                                fontSize = 10.sp
                            )
                        }
                    }
                }

                if (assessmentData != null) {
                    val h = assessmentData.height.toDoubleOrNull() ?: 170.0
                    val w = assessmentData.weight.toDoubleOrNull() ?: 70.0
                    val bmi = if (h > 0) String.format(java.util.Locale.US, "%.1f", w / Math.pow(h / 100.0, 2.0)) else "22.0"
                    Spacer(modifier = Modifier.height(12.dp))
                    Surface(
                        color = Color.White.copy(alpha = 0.09f),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "BP ${assessmentData.bloodPressure} mmHg  •  Sugar ${assessmentData.bloodSugar} mg/dL  •  HR ${assessmentData.heartRate} bpm  •  BMI $bmi",
                            color = Color.White.copy(alpha = 0.9f),
                            fontSize = 11.sp,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = onDownloadPdf,
                        colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Default.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Download PDF", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                    OutlinedButton(
                        onClick = onExplainClick,
                        shape = RoundedCornerShape(10.dp),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(Icons.Default.Insights, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Explainable AI", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }

                if (exportedPdf != null) {
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Saved: ${exportedPdf.locationLabel}",
                            color = Color(0xFF5EEAD4),
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.weight(1f)
                        )
                        if (exportedPdf.uri != null) {
                            TextButton(onClick = { onOpenPdf(exportedPdf.uri) }) {
                                Text("Open PDF", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        if (vitalEval != null) {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Clinical Measurement Interpretations",
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "BMI (${vitalEval.bmiClassification.bmi ?: "N/A"} kg/m2): ${vitalEval.bmiClassification.category}",
                        fontSize = 11.5.sp,
                        color = MedicalTealDark,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "Blood Pressure: ${vitalEval.bloodPressure.category} (${vitalEval.bloodPressure.systolicStatus} / ${vitalEval.bloodPressure.diastolicStatus}). ${vitalEval.bloodPressure.repeatAdvice}",
                        fontSize = 11.sp,
                        color = SlateDark,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                    Text(
                        text = "${vitalEval.glucose.glucoseType} Glucose: ${vitalEval.glucose.category}. HbA1c: ${vitalEval.glucose.hba1cCategory}.",
                        fontSize = 11.sp,
                        color = SlateDark,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                    Text(
                        text = "Resting Heart Rate: ${vitalEval.heartRate.category}",
                        fontSize = 11.sp,
                        color = SlateDark,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            }
        }

        Text(
            text = "Six-Condition Risk Screening",
            fontSize = 17.sp,
            fontWeight = FontWeight.ExtraBold,
            color = DarkNavy
        )
        Text(
            text = "Calculated across ${allConditions.size} conditions. Methodology distinguishes Experimental ML vs Rule-Based Score vs Guideline Estimate.",
            fontSize = 12.sp,
            color = SlateMedium,
            modifier = Modifier.padding(bottom = 14.dp)
        )

        allConditions.forEachIndexed { idx, (label, pred) ->
            RiskSectionCard(label, pred)
            if (idx < allConditions.lastIndex) {
                Spacer(modifier = Modifier.height(14.dp))
            }
        }

        if (assessmentData != null) {
            val mw = com.example.meditrust.utils.ClinicalEvaluation.evaluateMentalWellness(assessmentData)
            Spacer(modifier = Modifier.height(18.dp))
            Text(
                text = "Mental Wellness & Behavioral Screening (${mw.overallWellnessScore}/100)",
                fontSize = 16.sp,
                fontWeight = FontWeight.ExtraBold,
                color = DarkNavy
            )
            Text(
                text = mw.sleepSummary,
                fontSize = 12.sp,
                color = SlateMedium,
                modifier = Modifier.padding(bottom = 12.dp)
            )
            listOf(mw.stressBurnout, mw.anxietyIndex, mw.moodBalance).forEachIndexed { idx, dom ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(dom.title, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = DarkNavy)
                            Text("${dom.score}% (${dom.level})", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = MedicalTealDark)
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(dom.predictionMethod, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = MedicalTealDark)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(dom.primaryInsight, fontSize = 12.sp, color = SlateDark)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("Guidance: ${dom.recommendation}", fontSize = 11.5.sp, color = MedicalTealDark, fontWeight = FontWeight.Medium)
                    }
                }
                if (idx < 2) Spacer(modifier = Modifier.height(10.dp))
            }
        }
    }
}

@Composable
fun RiskSectionCard(title: String, prediction: RiskPrediction) {
    val levelColor = when (prediction.riskLevel) {
        "High" -> RoseAlert
        "Medium", "Moderate" -> AmberAlert
        else -> EmeraldAlert
    }
    val levelBg = when (prediction.riskLevel) {
        "High" -> RoseAlertBg
        "Medium", "Moderate" -> AmberAlertBg
        else -> EmeraldAlertBg
    }
    val levelBorder = when (prediction.riskLevel) {
        "High" -> RoseAlertBorder
        "Medium", "Moderate" -> AmberAlertBorder
        else -> EmeraldAlertBorder
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = title,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 16.sp,
                    color = DarkNavy
                )
                StatusBadge(prediction.riskLevel, levelBg, levelBorder, levelColor)
            }

            Spacer(modifier = Modifier.height(8.dp))
            val methodLabel = prediction.predictionMethod.ifBlank {
                if (prediction.confidenceScore > 0) "Experimental ML Model" else "Rule-Based Screening Score"
            }
            Surface(
                color = Color(0xFFF1F5F9),
                shape = RoundedCornerShape(6.dp)
            ) {
                Text(
                    text = methodLabel,
                    fontSize = 10.5.sp,
                    color = SlateDark,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                )
            }

            if (prediction.insufficientDataForReliableScreening) {
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Insufficient lab measurements provided for reliable screening.",
                    fontSize = 11.sp,
                    color = Color(0xFFB45309),
                    fontWeight = FontWeight.SemiBold
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                LinearProgressIndicator(
                    progress = { prediction.riskPercentage / 100f },
                    color = levelColor,
                    trackColor = SlateLight,
                    modifier = Modifier
                        .weight(1f)
                        .height(10.dp)
                        .clip(RoundedCornerShape(5.dp))
                )
                Spacer(modifier = Modifier.width(12.dp))
                Text(
                    text = "${prediction.riskPercentage}%",
                    fontSize = 19.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = levelColor
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = if (prediction.confidenceScore > 0) "Synthetic Test Benchmark" else "Validation Mode",
                    fontSize = 12.sp,
                    color = SlateMedium,
                    fontWeight = FontWeight.Medium
                )
                Surface(
                    color = MedicalTealLight,
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = if (prediction.confidenceScore > 0) "${prediction.confidenceScore}% Acc" else "Non-ML Rule/Guideline",
                        fontSize = 11.sp,
                        color = MedicalTealDark,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Surface(
                color = BackgroundLight,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(
                        imageVector = Icons.Default.Info,
                        contentDescription = "Insight",
                        tint = MedicalTeal,
                        modifier = Modifier.size(16.dp).padding(top = 2.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = prediction.primaryInsight,
                        fontSize = 12.sp,
                        color = DarkNavy.copy(alpha = 0.85f),
                        lineHeight = 17.sp
                    )
                }
            }

            if (prediction.missingMeasurements.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Missing Measurements: ${prediction.missingMeasurements.joinToString(", ")}",
                    fontSize = 11.sp,
                    color = SlateMedium
                )
            }

            if (prediction.clinicalLimitations.isNotBlank()) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Limitations: ${prediction.clinicalLimitations}",
                    fontSize = 10.5.sp,
                    color = SlateMedium
                )
            }

            if (prediction.recommendation.isNotBlank()) {
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    color = Color(0xFFF0FDFA),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.Top
                    ) {
                        Icon(
                            imageVector = Icons.Default.TipsAndUpdates,
                            contentDescription = "Recommendation",
                            tint = MedicalTealDark,
                            modifier = Modifier.size(16.dp).padding(top = 2.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = prediction.recommendation,
                            fontSize = 12.sp,
                            color = MedicalTealDark,
                            lineHeight = 17.sp
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun ExplainableTabContent(
    results: PredictionResults,
    history: List<PredictionResults> = emptyList()
) {
    var subTab by remember { mutableStateOf(0) }

    val xaiConditions = com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(results)
    val shortNames = listOf("Diabetes", "Hypertension", "Heart", "Stroke", "Kidney", "Respiratory")
    val previousResults = history.getOrNull(1)

    Column {
        Text(
            text = "Explainable AI Dashboard",
            fontSize = 18.sp,
            fontWeight = FontWeight.ExtraBold,
            color = DarkNavy
        )
        Text(
            text = "Inspect the exact clinical and lifestyle factors driving each AI risk score.",
            fontSize = 12.sp,
            color = SlateMedium,
            modifier = Modifier.padding(bottom = 12.dp)
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFE2E8F0), shape = RoundedCornerShape(10.dp))
                .padding(4.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            shortNames.chunked(3).forEachIndexed { rowIdx, rowLabels ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    rowLabels.forEachIndexed { colIdx, label ->
                        val tabIdx = rowIdx * 3 + colIdx
                        val selected = subTab == tabIdx
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .background(if (selected) Color.White else Color.Transparent, shape = RoundedCornerShape(8.dp))
                                .clickable { subTab = tabIdx }
                                .padding(vertical = 8.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = label,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (selected) MedicalTealDark else SlateMedium
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        val conditionTitle = xaiConditions.getOrNull(subTab)?.first?.removeSuffix(" Risk") ?: "Diabetes"
        val selectedPrediction = xaiConditions.getOrNull(subTab)?.second ?: results.diabetes
        val prevSelected = previousResults?.let {
            com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(it).getOrNull(subTab)?.second
        }
        val methodText = selectedPrediction.predictionMethod.ifBlank {
            if (selectedPrediction.confidenceScore > 0) "Experimental ML Model" else "Rule-Based Screening Score"
        }

        // Condition Banner inside Explainable AI
        Card(
            colors = CardDefaults.cardColors(containerColor = Color.White),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "$conditionTitle Screening",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = DarkNavy
                        )
                        Text(
                            text = "$methodText • ${selectedPrediction.riskLevel} Risk" +
                                if (selectedPrediction.confidenceScore > 0) " • Synthetic Test Acc ${selectedPrediction.confidenceScore}%" else "",
                            fontSize = 11.5.sp,
                            color = SlateMedium,
                            modifier = Modifier.padding(top = 2.dp)
                        )
                    }
                    Text(
                        text = "${selectedPrediction.riskPercentage}%",
                        fontSize = 24.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = when (selectedPrediction.riskLevel) {
                            "High" -> RoseAlert
                            "Medium", "Moderate" -> AmberAlert
                            else -> EmeraldAlert
                        }
                    )
                }
                if (prevSelected != null) {
                    val delta = selectedPrediction.riskPercentage - prevSelected.riskPercentage
                    val changeDesc = when {
                        delta > 0 -> "Increased by +$delta pts vs prior assessment (${prevSelected.riskPercentage}% -> ${selectedPrediction.riskPercentage}%)."
                        delta < 0 -> "Decreased by ${kotlin.math.abs(delta)} pts vs prior assessment (${prevSelected.riskPercentage}% -> ${selectedPrediction.riskPercentage}%)."
                        else -> "Unchanged vs prior assessment (${selectedPrediction.riskPercentage}%)."
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(text = changeDesc, fontSize = 11.sp, color = MedicalTealDark, fontWeight = FontWeight.SemiBold)
                }
                if (selectedPrediction.missingMeasurements.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Missing Measurements: ${selectedPrediction.missingMeasurements.joinToString(", ")}",
                        fontSize = 11.sp,
                        color = Color(0xFFB45309)
                    )
                }
                if (selectedPrediction.clinicalLimitations.isNotBlank()) {
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Limitation: ${selectedPrediction.clinicalLimitations}",
                        fontSize = 10.5.sp,
                        color = SlateMedium
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Text(
            text = "Contributing Factors (Risk-Enhancing vs Protective)",
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
            color = DarkNavy,
            modifier = Modifier.padding(bottom = 10.dp)
        )

        selectedPrediction.contributingFactors.forEach { factor ->
            FeatureImportanceRow(factor.name, factor.weight, factor.color, factor.description)
            Spacer(modifier = Modifier.height(10.dp))
        }

        if (selectedPrediction.recommendation.isNotBlank()) {
            Spacer(modifier = Modifier.height(6.dp))
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDFA)),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Actionable Patient Recommendation",
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = MedicalTealDark
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = selectedPrediction.recommendation,
                        fontSize = 12.sp,
                        color = DarkNavy,
                        lineHeight = 18.sp
                    )
                }
            }
        }
    }
}

@Composable
fun FeatureImportanceRow(
    name: String,
    weight: Int,
    colorHex: String,
    description: String
) {
    val isRiskEnhancing = weight > 0
    val badgeColor = when {
        weight > 0 -> RoseAlert
        weight < 0 -> EmeraldAlert
        else -> SlateMedium
    }
    val barColor = try {
        Color(android.graphics.Color.parseColor(colorHex))
    } catch (_: Exception) {
        badgeColor
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = name,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    color = DarkNavy
                )
                Surface(
                    color = badgeColor.copy(alpha = 0.12f),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = when {
                            isRiskEnhancing -> "+$weight risk factor"
                            weight < 0 -> "$weight protective"
                            else -> "0 neutral"
                        },
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = badgeColor,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            val weightRatio = (Math.abs(weight) / 30f).coerceIn(0.08f, 1f)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .background(SlateLight, shape = RoundedCornerShape(3.dp))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .fillMaxWidth(fraction = weightRatio)
                        .background(barColor, shape = RoundedCornerShape(3.dp))
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = description,
                fontSize = 11.sp,
                color = SlateMedium,
                lineHeight = 16.sp
            )
        }
    }
}
