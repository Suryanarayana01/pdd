package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.navigation.NavController
import android.content.Context
import android.widget.Toast
import androidx.compose.ui.platform.LocalContext
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.model.RiskPrediction
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.HealthViewModel
import java.io.File
import java.io.FileOutputStream

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportsScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val predictionHistory = healthViewModel.predictionHistory.collectAsState().value
    val assessmentData = healthViewModel.assessmentData.collectAsState().value
    var selectedReport by remember { mutableStateOf<PredictionResults?>(null) }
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
                Column(modifier = Modifier.verticalScroll(scrollState)) {
                    predictionHistory.forEach { report ->
                        ReportListItem(report) {
                            selectedReport = report
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                    }
                }
            }
        }
    }

    // Modal dialog to review report details & download PDF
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
    assessmentData: AssessmentData? = null,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current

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

                // Assessment Details Preview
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

                RiskDetailSection("Diabetes", report.diabetes)
                Spacer(modifier = Modifier.height(12.dp))
                RiskDetailSection("Hypertension", report.hypertension)
                Spacer(modifier = Modifier.height(12.dp))
                RiskDetailSection("Heart Disease", report.heartDisease)

                Spacer(modifier = Modifier.height(16.dp))

                // Download PDF Button
                Button(
                    onClick = {
                        val pdfFile = generatePdfReport(context, report, assessmentData)
                        if (pdfFile != null) {
                            Toast.makeText(context, "Report saved: ${pdfFile.name}", Toast.LENGTH_LONG).show()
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
                    Text("Download MediTrust_AI_Report.pdf", fontWeight = FontWeight.Bold)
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

fun generatePdfReport(context: Context, report: PredictionResults, assessment: AssessmentData?): File? {
    try {
        val pdfDocument = android.graphics.pdf.PdfDocument()
        val pageInfo = android.graphics.pdf.PdfDocument.PageInfo.Builder(595, 842, 1).create()
        val page = pdfDocument.startPage(pageInfo)
        val canvas = page.canvas
        val paint = android.graphics.Paint()

        val currentUser = com.google.firebase.auth.FirebaseAuth.getInstance().currentUser
        val patientName = currentUser?.displayName ?: "Verified Patient"
        val patientEmail = currentUser?.email ?: "patient@meditrust.ai"

        // Title & Header
        paint.color = android.graphics.Color.parseColor("#0F172A")
        paint.textSize = 18f
        paint.isFakeBoldText = true
        canvas.drawText("MediTrust AI - Explainable Predictive Health Report", 40f, 50f, paint)

        paint.textSize = 10.5f
        paint.isFakeBoldText = false
        paint.color = android.graphics.Color.parseColor("#0D9488")
        canvas.drawText("Explainable Artificial Intelligence for Clinical Decision Support", 40f, 68f, paint)

        paint.textSize = 9.5f
        paint.color = android.graphics.Color.parseColor("#64748B")
        canvas.drawText("Assessment Date: ${report.dateGenerated}", 40f, 84f, paint)

        // Divider
        paint.color = android.graphics.Color.parseColor("#0D9488")
        paint.strokeWidth = 2f
        canvas.drawLine(40f, 96f, 555f, 96f, paint)

        var yPos = 118f

        // 1. Patient Information
        paint.color = android.graphics.Color.parseColor("#0F172A")
        paint.textSize = 12f
        paint.isFakeBoldText = true
        canvas.drawText("Patient Identification & Demographics:", 40f, yPos, paint)
        yPos += 18f

        paint.textSize = 9.5f
        paint.isFakeBoldText = false
        paint.color = android.graphics.Color.parseColor("#334155")
        canvas.drawText("Name: $patientName  |  Email: $patientEmail", 40f, yPos, paint)
        yPos += 16f

        if (assessment != null) {
            val h = assessment.height.toDoubleOrNull() ?: 170.0
            val w = assessment.weight.toDoubleOrNull() ?: 70.0
            val bmi = if (h > 0) String.format(java.util.Locale.US, "%.1f", w / Math.pow(h / 100.0, 2.0)) else "22.0"

            canvas.drawText("Age: ${assessment.age} Years  |  Gender: ${assessment.gender}  |  Height: ${assessment.height} cm  |  Weight: ${assessment.weight} kg  |  BMI: $bmi kg/m²", 40f, yPos, paint)
            yPos += 20f

            // 2. Clinical Measurements
            paint.color = android.graphics.Color.parseColor("#0F172A")
            paint.textSize = 12f
            paint.isFakeBoldText = true
            canvas.drawText("Clinical Measurements & Lifestyle Factors:", 40f, yPos, paint)
            yPos += 18f

            paint.textSize = 9.5f
            paint.isFakeBoldText = false
            paint.color = android.graphics.Color.parseColor("#334155")
            canvas.drawText("Blood Pressure: ${assessment.bloodPressure} mmHg  |  Blood Sugar: ${assessment.bloodSugar} mg/dL  |  Heart Rate: ${assessment.heartRate} bpm", 40f, yPos, paint)
            yPos += 16f
            canvas.drawText("Smoking Status: ${assessment.smokingStatus}  |  Exercise Frequency: ${assessment.exerciseFrequency}", 40f, yPos, paint)
            yPos += 16f
            if (assessment.symptoms.isNotEmpty()) {
                canvas.drawText("Reported Somatic Symptoms: ${assessment.symptoms.joinToString(", ")}", 40f, yPos, paint)
                yPos += 16f
            }
            yPos += 6f
        }

        // 3. AI Risk Predictions
        paint.color = android.graphics.Color.parseColor("#0F172A")
        paint.textSize = 12f
        paint.isFakeBoldText = true
        canvas.drawText("AI Predicted Health Risk Analysis & Model Confidence:", 40f, yPos, paint)
        yPos += 18f

        fun drawCondition(title: String, risk: RiskPrediction) {
            paint.textSize = 10.5f
            paint.isFakeBoldText = true
            paint.color = android.graphics.Color.parseColor("#0F172A")
            canvas.drawText("$title: ${risk.riskPercentage}% (${risk.riskLevel} Risk Category) — Confidence: ${risk.confidenceScore}%", 40f, yPos, paint)
            yPos += 14f

            paint.textSize = 9f
            paint.isFakeBoldText = false
            paint.color = android.graphics.Color.parseColor("#475569")
            canvas.drawText("Insight: ${risk.primaryInsight}", 40f, yPos, paint)
            yPos += 14f

            if (risk.contributingFactors.isNotEmpty()) {
                val factorText = risk.contributingFactors.joinToString("  |  ") { f ->
                    "${f.name} (${if (f.weight > 0) "+" else ""}${f.weight} pts)"
                }
                canvas.drawText("Explainable Factors: $factorText", 40f, yPos, paint)
                yPos += 14f
            }

            if (!risk.recommendation.isNullOrBlank()) {
                paint.color = android.graphics.Color.parseColor("#0D9488")
                canvas.drawText("Recommendation: ${risk.recommendation}", 40f, yPos, paint)
                yPos += 16f
            } else {
                yPos += 4f
            }
        }

        drawCondition("1. Diabetes Risk", report.diabetes)
        drawCondition("2. Hypertension Risk", report.hypertension)
        drawCondition("3. Heart Disease Risk", report.heartDisease)

        // Academic Disclaimer
        yPos += 10f
        paint.color = android.graphics.Color.parseColor("#CBD5E1")
        paint.strokeWidth = 1f
        canvas.drawLine(40f, yPos, 555f, yPos, paint)
        yPos += 18f

        paint.color = android.graphics.Color.parseColor("#64748B")
        paint.textSize = 8.5f
        paint.isFakeBoldText = false
        canvas.drawText("Academic Educational Disclaimer: MediTrust AI provides educational estimations based on prototype ML weights.", 40f, yPos, paint)
        yPos += 12f
        canvas.drawText("This report does not constitute a formal medical diagnosis or prescription. Always consult a certified healthcare professional.", 40f, yPos, paint)

        pdfDocument.finishPage(page)

        val outputDir = context.getExternalFilesDir(android.os.Environment.DIRECTORY_DOCUMENTS) ?: context.filesDir
        val file = File(outputDir, "MediTrust_AI_Report.pdf")
        val outputStream = FileOutputStream(file)
        pdfDocument.writeTo(outputStream)
        outputStream.close()
        pdfDocument.close()
        return file
    } catch (e: Exception) {
        android.util.Log.e("MediTrustPDF", "PDF_FAILED", e)
        return null
    }
}

@Composable
fun RiskDetailSection(name: String, risk: com.example.meditrust.model.RiskPrediction) {
    val color = when (risk.riskLevel) {
        "High" -> RoseAlert
        "Moderate" -> AmberAlert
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
