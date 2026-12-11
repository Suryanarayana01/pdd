package com.example.meditrust.ui.screens

import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.navigation.NavController
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.model.RiskPrediction
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.HealthViewModel
import java.io.File
import java.io.FileOutputStream

data class PdfExportResult(
    val uri: Uri?,
    val file: File?,
    val displayName: String,
    val locationLabel: String
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportsScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val context = LocalContext.current
    val predictionHistory = healthViewModel.predictionHistory.collectAsState().value
    val assessmentData = healthViewModel.assessmentData.collectAsState().value
    var selectedReport by remember { mutableStateOf<PredictionResults?>(null) }
    var lastExport by remember { mutableStateOf<PdfExportResult?>(null) }
    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "Medical Records & Reports",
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
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            if (predictionHistory.isEmpty()) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(20.dp),
                    modifier = Modifier.fillMaxWidth().padding(top = 24.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 40.dp, horizontal = 24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Surface(
                            color = MedicalTealLight,
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.size(64.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Default.Assignment,
                                    contentDescription = "No reports",
                                    tint = MedicalTealDark,
                                    modifier = Modifier.size(32.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(14.dp))
                        Text(
                            text = "No Health Reports Yet",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = DarkNavy
                        )
                        Text(
                            text = "Complete a health assessment to generate your tri-condition AI report and downloadable PDF.",
                            fontSize = 13.sp,
                            color = SlateMedium,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(top = 6.dp, bottom = 20.dp)
                        )
                        Button(
                            onClick = { navController.navigate(Screen.HealthAssessment.route) },
                            colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.AddCircleOutline, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Start Health Assessment", fontWeight = FontWeight.Bold, color = Color.White)
                        }
                    }
                }
            } else {
                // Quick download card for the latest report
                val latestReport = predictionHistory.first()
                Card(
                    colors = CardDefaults.cardColors(containerColor = DarkNavy),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "Latest Clinical PDF Report",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp
                        )
                        Text(
                            text = "Generated ${latestReport.dateGenerated} • Includes vitals, 6 risk scores & XAI factors",
                            color = Color.White.copy(alpha = 0.78f),
                            fontSize = 12.sp,
                            modifier = Modifier.padding(top = 2.dp, bottom = 12.dp)
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Button(
                                onClick = {
                                    val exported = exportPdfToDownloads(context, latestReport, assessmentData)
                                    if (exported != null) {
                                        lastExport = exported
                                        healthViewModel.recordReportExport(latestReport.dateGenerated)
                                        Toast.makeText(
                                            context,
                                            "Saved to ${exported.locationLabel}",
                                            Toast.LENGTH_LONG
                                        ).show()
                                    } else {
                                        Toast.makeText(context, "Could not generate PDF", Toast.LENGTH_SHORT).show()
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Default.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Download PDF", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color.White)
                            }
                            if (lastExport?.uri != null) {
                                OutlinedButton(
                                    onClick = { openPdfUri(context, lastExport!!.uri!!) },
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                                ) {
                                    Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Open", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                }
                            }
                        }
                        if (lastExport != null) {
                            Text(
                                text = "Saved: ${lastExport!!.locationLabel}",
                                color = Color(0xFF5EEAD4),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(top = 8.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Text(
                    text = "Assessment History (${predictionHistory.size})",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = DarkNavy,
                    modifier = Modifier.padding(bottom = 10.dp)
                )

                Column(modifier = Modifier.verticalScroll(scrollState)) {
                    predictionHistory.forEach { report ->
                        ReportListItem(report) {
                            selectedReport = report
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                    }
                    Spacer(modifier = Modifier.height(16.dp))
                }
            }
        }
    }

    if (selectedReport != null) {
        ReportDetailsDialog(
            report = selectedReport!!,
            assessmentData = assessmentData,
            onDismiss = { selectedReport = null }
        )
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
                    text = "${report.dateGenerated} • 6 Conditions Evaluated (DM ${report.diabetes.riskPercentage}% | HTN ${report.hypertension.riskPercentage}% | HD ${report.heartDisease.riskPercentage}%)",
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
    assessmentData: AssessmentData? = null,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    var exportedPdf by remember { mutableStateOf<PdfExportResult?>(null) }

    Dialog(onDismissRequest = onDismiss) {
        Card(
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 24.dp)
        ) {
            Column(
                modifier = Modifier
                    .padding(20.dp)
                    .verticalScroll(rememberScrollState())
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Clinical Assessment Details",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = DarkNavy
                    )
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Close", tint = SlateMedium)
                    }
                }

                Text(
                    text = "Generated on ${report.dateGenerated}",
                    fontSize = 12.sp,
                    color = SlateMedium,
                    modifier = Modifier.padding(bottom = 12.dp)
                )

                if (assessmentData != null) {
                    val heightNum = assessmentData.height.toDoubleOrNull() ?: 170.0
                    val weightNum = assessmentData.weight.toDoubleOrNull() ?: 70.0
                    val bmiVal = if (heightNum > 0) String.format(java.util.Locale.US, "%.1f", weightNum / Math.pow(heightNum / 100.0, 2.0)) else "22.0"

                    Surface(
                        color = Color(0xFFF8FAFC),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("Patient Metrics:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SlateDark)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("Age: ${assessmentData.age} | Gender: ${assessmentData.gender} | BMI: $bmiVal kg/m²", fontSize = 11.sp, color = DarkNavy)
                            Text("BP: ${assessmentData.bloodPressure} | Sugar: ${assessmentData.bloodSugar} mg/dL | HR: ${assessmentData.heartRate} bpm", fontSize = 11.sp, color = DarkNavy)
                            Text("Smoking: ${assessmentData.smokingStatus} | Exercise: ${assessmentData.exerciseFrequency}", fontSize = 11.sp, color = DarkNavy)
                        }
                    }
                }

                com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(report, assessmentData).forEachIndexed { idx, (label, pred) ->
                    RiskDetailSection(label.removeSuffix(" Risk"), pred)
                    if (idx < 5) Spacer(modifier = Modifier.height(12.dp))
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Download PDF Button -> saves directly to public Downloads/MediTrust_AI_Report.pdf
                Button(
                    onClick = {
                        val exported = exportPdfToDownloads(context, report, assessmentData)
                        if (exported != null) {
                            exportedPdf = exported
                            Toast.makeText(
                                context,
                                "Saved to ${exported.locationLabel}",
                                Toast.LENGTH_LONG
                            ).show()
                        } else {
                            Toast.makeText(context, "Could not generate PDF", Toast.LENGTH_SHORT).show()
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Download MediTrust_AI_Report.pdf", fontWeight = FontWeight.Bold, color = Color.White)
                }

                if (exportedPdf != null) {
                    Spacer(modifier = Modifier.height(10.dp))
                    Surface(
                        color = EmeraldAlertBg,
                        shape = RoundedCornerShape(10.dp),
                        border = CardDefaults.outlinedCardBorder().copy(
                            brush = androidx.compose.ui.graphics.SolidColor(EmeraldAlertBorder)
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(
                                text = "Saved to ${exportedPdf!!.locationLabel}",
                                color = EmeraldAlert,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold
                            )
                            if (exportedPdf!!.uri != null) {
                                Spacer(modifier = Modifier.height(8.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Button(
                                        onClick = { openPdfUri(context, exportedPdf!!.uri!!) },
                                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldAlert),
                                        shape = RoundedCornerShape(8.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Open PDF", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                    }
                                    OutlinedButton(
                                        onClick = { sharePdfUri(context, exportedPdf!!.uri!!) },
                                        shape = RoundedCornerShape(8.dp),
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(14.dp), tint = DarkNavy)
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Share", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = DarkNavy)
                                    }
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                OutlinedButton(
                    onClick = onDismiss,
                    shape = RoundedCornerShape(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Close Record", color = SlateDark)
                }
            }
        }
    }
}

fun openPdfUri(context: Context, uri: Uri) {
    try {
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/pdf")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(Intent.createChooser(intent, "Open MediTrust AI Report"))
    } catch (e: Exception) {
        Toast.makeText(context, "No PDF viewer app found. File is saved in Downloads.", Toast.LENGTH_LONG).show()
    }
}

fun sharePdfUri(context: Context, uri: Uri) {
    try {
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "application/pdf"
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, "MediTrust AI Health Report")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(Intent.createChooser(intent, "Share MediTrust AI Report"))
    } catch (e: Exception) {
        Toast.makeText(context, "Unable to share PDF: ${e.localizedMessage}", Toast.LENGTH_SHORT).show()
    }
}

private fun wrapPdfText(text: String, paint: android.graphics.Paint, maxWidth: Float): List<String> {
    if (text.isBlank()) return emptyList()
    val words = text.split(" ")
    val lines = mutableListOf<String>()
    var currentLine = StringBuilder()
    for (word in words) {
        val candidate = if (currentLine.isEmpty()) word else "$currentLine $word"
        if (paint.measureText(candidate) <= maxWidth) {
            currentLine = StringBuilder(candidate)
        } else {
            if (currentLine.isNotEmpty()) lines.add(currentLine.toString())
            currentLine = StringBuilder(word)
        }
    }
    if (currentLine.isNotEmpty()) lines.add(currentLine.toString())
    return lines
}

private fun buildPdfDocument(context: Context, report: PredictionResults, assessment: AssessmentData?): android.graphics.pdf.PdfDocument {
    val pdfDocument = android.graphics.pdf.PdfDocument()
    var pageNumber = 1
    var page = pdfDocument.startPage(android.graphics.pdf.PdfDocument.PageInfo.Builder(595, 842, pageNumber).create())
    var canvas = page.canvas
    val paint = android.graphics.Paint().apply { isAntiAlias = true }
    var yPos = 50f
    val leftMargin = 40f
    val maxWidth = 515f

    fun ensureSpace(neededHeight: Float) {
        if (yPos + neededHeight > 790f) {
            pdfDocument.finishPage(page)
            pageNumber++
            page = pdfDocument.startPage(android.graphics.pdf.PdfDocument.PageInfo.Builder(595, 842, pageNumber).create())
            canvas = page.canvas
            yPos = 50f
        }
    }

    fun drawWrapped(text: String, textSize: Float, colorHex: String, bold: Boolean = false, lineHeight: Float = 14f) {
        paint.textSize = textSize
        paint.isFakeBoldText = bold
        paint.color = android.graphics.Color.parseColor(colorHex)
        val lines = wrapPdfText(text, paint, maxWidth)
        for (line in lines) {
            ensureSpace(lineHeight)
            canvas.drawText(line, leftMargin, yPos, paint)
            yPos += lineHeight
        }
    }

    val prefs = com.example.meditrust.data.SharedPreferencesManager(context)
    val currentUser = prefs.getLoggedInUserProfile()
    val patientName = currentUser?.name?.takeIf { it.isNotBlank() } ?: "Verified Patient"
    val patientEmail = currentUser?.email?.takeIf { it.isNotBlank() } ?: (prefs.getLoggedInUserEmail() ?: "patient@meditrust.ai")

    // Title & Header
    drawWrapped("MindTrack AI - Mental Wellness & Predictive Health Report", 17f, "#0F172A", bold = true, lineHeight = 20f)
    drawWrapped("AI Mental Health Monitoring & Explainable Predictive Decision Support", 10.5f, "#0D9488", bold = false, lineHeight = 16f)
    drawWrapped("Assessment Date: ${report.dateGenerated}", 9.5f, "#64748B", bold = false, lineHeight = 14f)

    paint.color = android.graphics.Color.parseColor("#0D9488")
    paint.strokeWidth = 2f
    canvas.drawLine(leftMargin, yPos, 555f, yPos, paint)
    yPos += 20f

    // 1. Patient Information
    val evalObj = com.example.meditrust.utils.ClinicalEvaluation
    val emergency = assessment?.let { evalObj.evaluateEmergencyRedFlags(it) }
    if (emergency?.isEmergency == true) {
        drawWrapped("PRIORITY EMERGENCY WARNING — CALL ${emergency.emergencyNumber} (INDIA)", 11.5f, "#DC2626", bold = true, lineHeight = 16f)
        drawWrapped(emergency.message, 9f, "#991B1B", bold = false, lineHeight = 13.5f)
        drawWrapped("Triggers: ${emergency.alerts.joinToString(" | ")}", 9f, "#991B1B", bold = true, lineHeight = 15f)
        yPos += 6f
    }

    // 1. Patient Information
    drawWrapped("1. Patient Identification, Demographics & BMI Classification:", 11.5f, "#0F172A", bold = true, lineHeight = 17f)
    drawWrapped("Name: $patientName  |  Email: $patientEmail", 9.5f, "#334155", bold = false, lineHeight = 14f)

    if (assessment != null) {
        val vitals = evalObj.buildVitalInterpretations(assessment)
        val bmiVal = vitals.bmiClassification.bmi?.let { String.format(java.util.Locale.US, "%.1f", it) } ?: "N/A"
        fun fmtOpt(raw: String, unit: String): String =
            evalObj.parseOptionalDouble(raw)?.let { "$it $unit" } ?: "Not Provided"

        drawWrapped(
            "Age: ${assessment.age} Yrs  |  Gender: ${assessment.gender}  |  Height: ${assessment.height} cm  |  Weight: ${assessment.weight} kg  |  BMI: $bmiVal kg/m2 (${vitals.bmiClassification.category})",
            9.5f,
            "#334155",
            lineHeight = 14f
        )
        drawWrapped(
            "BMI Note (${vitals.bmiClassification.source}): ${vitals.bmiClassification.note}",
            8.5f,
            "#64748B",
            lineHeight = 14f
        )

        yPos += 4f
        drawWrapped("2. Vital Signs, Lifestyle & Guideline Interpretations:", 11.5f, "#0F172A", bold = true, lineHeight = 17f)
        drawWrapped(
            "Blood Pressure: ${assessment.bloodPressure} mmHg (${vitals.bloodPressure.category})  |  ${vitals.glucose.glucoseType} Sugar: ${assessment.bloodSugar} mg/dL (${vitals.glucose.category})",
            9.5f,
            "#334155",
            lineHeight = 14f
        )
        drawWrapped(
            "Heart Rate: ${assessment.heartRate} bpm (${vitals.heartRate.category})  |  Smoking: ${assessment.smokingStatus}  |  Exercise: ${assessment.exerciseFrequency}",
            9.5f,
            "#334155",
            lineHeight = 14f
        )
        drawWrapped(
            "BP Reason (${vitals.bloodPressure.guideline}): SYS ${vitals.bloodPressure.systolicStatus}, DIA ${vitals.bloodPressure.diastolicStatus}. ${vitals.bloodPressure.reason} ${vitals.bloodPressure.repeatAdvice}",
            8.5f,
            "#475569",
            lineHeight = 12.5f
        )
        drawWrapped(
            "Glucose Ref (ADA): ${vitals.glucose.referenceRange}. HbA1c: ${vitals.glucose.hba1cCategory}. ${vitals.glucose.note}",
            8.5f,
            "#475569",
            lineHeight = 12.5f
        )
        if (assessment.symptoms.isNotEmpty()) {
            drawWrapped(
                "Reported Symptoms: ${assessment.symptoms.joinToString(", ")}",
                9.5f,
                "#334155",
                lineHeight = 14f
            )
        }

        val mw = evalObj.evaluateMentalWellness(assessment)
        yPos += 4f
        drawWrapped("2B. Real-Time Mental Wellness & Behavioral Assessment (Index: ${mw.overallWellnessScore}/100):", 11.5f, "#0F172A", bold = true, lineHeight = 17f)
        drawWrapped(
            "Mood: ${assessment.moodState}  |  Stress: ${assessment.stressLevel}/10  |  Sleep: ${assessment.sleepHours}h (${assessment.sleepQuality})  |  Social: ${assessment.socialEngagement}  |  Focus: ${assessment.focusEnergy}",
            9.5f,
            "#334155",
            lineHeight = 14f
        )
        drawWrapped(
            "${mw.stressBurnout.title}: ${mw.stressBurnout.score}% (${mw.stressBurnout.level})  |  ${mw.anxietyIndex.title}: ${mw.anxietyIndex.score}% (${mw.anxietyIndex.level})  |  ${mw.moodBalance.title}: ${mw.moodBalance.score}% (${mw.moodBalance.level})",
            9f,
            "#0D9488",
            bold = true,
            lineHeight = 13.5f
        )
        if (assessment.behavioralTriggers.isNotBlank()) {
            drawWrapped("Behavioral Triggers / Notes: ${assessment.behavioralTriggers}", 8.5f, "#475569", lineHeight = 12.5f)
        }
        drawWrapped("Sleep & Support: ${mw.sleepSummary} Tele-MANAS (India): 14416.", 8.5f, "#475569", lineHeight = 12.5f)

        yPos += 4f
        drawWrapped("3. Optional Lab & History Parameters (Missing Shown As Not Provided):", 11.5f, "#0F172A", bold = true, lineHeight = 17f)
        drawWrapped(
            "Cholesterol (Total/HDL/LDL): ${fmtOpt(assessment.totalCholesterol, "mg/dL")} / ${fmtOpt(assessment.hdlCholesterol, "mg/dL")} / ${fmtOpt(assessment.ldlCholesterol, "mg/dL")}  |  HbA1c: ${fmtOpt(assessment.hba1c, "%")}  |  SpO2: ${fmtOpt(assessment.spo2, "%")}",
            8.5f,
            "#334155",
            lineHeight = 13f
        )
        drawWrapped(
            "Creatinine: ${fmtOpt(assessment.serumCreatinine, "mg/dL")}  |  eGFR: ${fmtOpt(assessment.egfr, "mL/min/1.73m2")}  |  UACR: ${fmtOpt(assessment.uacr, "mg/g")}  |  Stroke/TIA: ${if (assessment.strokeTiaHistory) "Yes" else "No/Unreported"}  |  AFib: ${if (assessment.atrialFibrillationHistory) "Yes" else "No/Unreported"}",
            8.5f,
            "#334155",
            lineHeight = 13f
        )
        val histParts = listOfNotNull(
            assessment.familyHistory.takeIf { it.isNotBlank() }?.let { "Family: $it" },
            assessment.previousMedicalHistory.takeIf { it.isNotBlank() }?.let { "Medical: $it" },
            assessment.medicationHistory.takeIf { it.isNotBlank() }?.let { "Meds: $it" },
            assessment.respiratoryHistory.takeIf { it.isNotBlank() }?.let { "Respiratory: $it" }
        )
        drawWrapped(
            if (histParts.isNotEmpty()) histParts.joinToString("  |  ") else "History/Medications: Not Provided",
            8.5f,
            "#475569",
            lineHeight = 14f
        )
        yPos += 6f
    }

    // 4. AI Risk Predictions
    drawWrapped("4. Six-Condition Risk Screening, Methodology & Explainable Factors:", 11.5f, "#0F172A", bold = true, lineHeight = 17f)

    fun drawCondition(title: String, risk: RiskPrediction) {
        ensureSpace(58f)
        val methodText = risk.predictionMethod.ifBlank {
            if (risk.confidenceScore > 0) "Experimental ML Model" else "Rule-Based Screening Score"
        }
        val valText = if (risk.confidenceScore > 0) "Synthetic Test Acc: ${risk.confidenceScore}%" else "Non-ML Score"
        drawWrapped(
            "$title: ${risk.riskPercentage}% (${risk.riskLevel} Risk) — $methodText | $valText",
            10f,
            "#0F172A",
            bold = true,
            lineHeight = 14.5f
        )
        drawWrapped("Insight: ${risk.primaryInsight}", 8.5f, "#475569", lineHeight = 12.5f)
        if (risk.contributingFactors.isNotEmpty()) {
            val factorText = risk.contributingFactors.joinToString("  |  ") { f ->
                "${f.name} (${if (f.weight > 0) "+" else ""}${f.weight} pts)"
            }
            drawWrapped("Factors: $factorText", 8.5f, "#475569", lineHeight = 12.5f)
        }
        if (risk.missingMeasurements.isNotEmpty()) {
            drawWrapped("Missing Measurements: ${risk.missingMeasurements.joinToString(", ")}", 8.5f, "#B45309", lineHeight = 12.5f)
        }
        if (risk.clinicalLimitations.isNotBlank()) {
            drawWrapped("Limitation: ${risk.clinicalLimitations}", 8f, "#64748B", lineHeight = 12f)
        }
        if (risk.recommendation.isNotBlank()) {
            drawWrapped("Preventive Guidance: ${risk.recommendation}", 8.5f, "#0D9488", lineHeight = 13f)
        }
        yPos += 6f
    }

    com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(report, assessment).forEachIndexed { idx, (label, pred) ->
        drawCondition("${idx + 1}. $label", pred)
    }

    // Limitations & Clinical References
    ensureSpace(65f)
    yPos += 4f
    paint.color = android.graphics.Color.parseColor("#CBD5E1")
    paint.strokeWidth = 1f
    canvas.drawLine(leftMargin, yPos, 555f, yPos, paint)
    yPos += 14f

    drawWrapped(
        "Medical Limitations & Disclaimer: MindTrack AI provides experimental preventive screening, not medical diagnoses, psychiatric diagnoses, prescriptions, or instructions to stop prescribed medication. Trained ML models used a synthetic 1,500-row dataset and are not externally validated. Consult a qualified clinician. For medical emergencies in India call 112; for mental crisis support call Tele-MANAS 14416.",
        8f,
        "#334155",
        lineHeight = 11.5f
    )
    drawWrapped(
        "References: WHO BMI (who.int) | ACC/AHA BP Guideline (heart.org) | ADA Diabetes Standards (diabetesjournals.org) | KDIGO CKD (kdigo.org) | GOLD COPD (goldcopd.org) | MedlinePlus (medlineplus.gov)",
        8f,
        "#64748B",
        lineHeight = 11.5f
    )

    pdfDocument.finishPage(page)
    return pdfDocument
}

fun exportPdfToDownloads(context: Context, report: PredictionResults, assessment: AssessmentData?): PdfExportResult? {
    val fileName = "MindTrack_AI_Report.pdf"
    val pdfDocument = try {
        buildPdfDocument(context, report, assessment)
    } catch (e: Exception) {
        android.util.Log.e("MediTrustPDF", "PDF_BUILD_FAILED", e)
        return null
    }

    return try {
        var savedUri: Uri? = null

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            // Delete any prior MediTrust_AI_Report.pdf created by this app so the exact filename is reused cleanly
            try {
                resolver.query(
                    MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                    arrayOf(MediaStore.Downloads._ID),
                    "${MediaStore.Downloads.DISPLAY_NAME} = ?",
                    arrayOf(fileName),
                    null
                )?.use { cursor ->
                    val idCol = cursor.getColumnIndexOrThrow(MediaStore.Downloads._ID)
                    while (cursor.moveToNext()) {
                        val existingUri = ContentUris.withAppendedId(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cursor.getLong(idCol))
                        resolver.delete(existingUri, null, null)
                    }
                }
            } catch (_: Exception) {
                // Ignore query/delete errors from older installs with different signatures
            }

            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
                put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }

            val collection = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
            val uri = resolver.insert(collection, values)
            if (uri != null) {
                resolver.openOutputStream(uri)?.use { out ->
                    pdfDocument.writeTo(out)
                }
                values.clear()
                values.put(MediaStore.Downloads.IS_PENDING, 0)
                resolver.update(uri, values, null, null)
                savedUri = uri
            }
        }

        // Also write app-private Documents copy for internal backup
        val privateDir = context.getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS) ?: context.filesDir
        val privateFile = File(privateDir, fileName)
        FileOutputStream(privateFile).use { out ->
            pdfDocument.writeTo(out)
        }
        pdfDocument.close()

        val label = if (savedUri != null) "Downloads/$fileName" else privateFile.absolutePath
        PdfExportResult(
            uri = savedUri,
            file = privateFile,
            displayName = fileName,
            locationLabel = label
        )
    } catch (e: Exception) {
        try { pdfDocument.close() } catch (_: Exception) {}
        android.util.Log.e("MediTrustPDF", "PDF_EXPORT_FAILED", e)
        null
    }
}

fun generatePdfReport(context: Context, report: PredictionResults, assessment: AssessmentData?): File? {
    return exportPdfToDownloads(context, report, assessment)?.file
}

@Composable
fun RiskDetailSection(name: String, risk: RiskPrediction) {
    val color = when (risk.riskLevel) {
        "High" -> RoseAlert
        "Medium", "Moderate" -> AmberAlert
        else -> EmeraldAlert
    }

    Surface(
        color = Color(0xFFF8FAFC),
        shape = RoundedCornerShape(12.dp),
        border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(Color(0xFFE2E8F0))),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = name, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = DarkNavy)
                Surface(
                    color = color.copy(alpha = 0.15f),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = "${risk.riskLevel} (${risk.riskPercentage}%)",
                        color = color,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(4.dp))
            Text(text = risk.primaryInsight, fontSize = 12.sp, color = SlateMedium)
        }
    }
}
