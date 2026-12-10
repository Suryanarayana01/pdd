package com.example.meditrust.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.History
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HealthHistoryScreen(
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
                        text = "Health History",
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
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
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

            Text(
                text = "Chronological Assessment History",
                fontSize = 18.sp,
                fontWeight = FontWeight.ExtraBold,
                color = DarkNavy
            )
            Text(
                text = "Review all your historical assessments and risk percentage predictions.",
                fontSize = 12.sp,
                color = SlateMedium,
                modifier = Modifier.padding(top = 2.dp, bottom = 20.dp)
            )

            if (predictionHistory.isEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 64.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.History,
                        contentDescription = "No history",
                        tint = SlateMedium,
                        modifier = Modifier.size(64.dp)
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "No assessment history found",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Your completed clinical assessments will be archived here for comparison.",
                        fontSize = 13.sp,
                        color = SlateMedium,
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 24.dp)
                    )
                }
            } else {
                predictionHistory.forEach { report ->
                    ReportListItem(report = report) {
                        selectedReport = report
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                }
            }
        }
    }

    // Reuse the exact summary dialog layout from ReportsScreen.kt
    if (selectedReport != null) {
        ReportDetailsDialog(
            report = selectedReport!!,
            assessmentData = assessmentData
        ) {
            selectedReport = null
        }
    }
}
