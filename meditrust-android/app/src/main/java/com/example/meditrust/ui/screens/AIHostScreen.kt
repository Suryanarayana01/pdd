package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Info
import androidx.compose.material3.*
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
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
    val predictionResults = healthViewModel.predictionResults.collectAsState().value
    var selectedTab by remember { mutableStateOf(0) }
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
                    IconButton(onClick = { navController.navigate(Screen.Dashboard.route) {
                        popUpTo(Screen.Dashboard.route) { inclusive = false }
                    } }) {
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
        if (predictionResults == null) {
            Box(
                modifier = Modifier.fillMaxSize().padding(innerPadding),
                contentAlignment = Alignment.Center
            ) {
                Text("No prediction results available. Please take an assessment first.")
            }
        } else {
            Column(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                // Tab Selection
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
                        PredictionsTabContent(predictionResults)
                    } else {
                        ExplainableTabContent(predictionResults)
                    }
                }
            }
        }
    }
}

@Composable
fun PredictionsTabContent(results: PredictionResults) {
    Column {
        Text(
            text = "Risk Analysis",
            fontSize = 18.sp,
            fontWeight = FontWeight.ExtraBold,
            color = DarkNavy
        )
        Text(
            text = "Dynamic healthcare predictions calculated from your vital readings.",
            fontSize = 12.sp,
            color = SlateMedium,
            modifier = Modifier.padding(bottom = 16.dp)
        )

        RiskSectionCard("Diabetes Risk", results.diabetes)
        Spacer(modifier = Modifier.height(16.dp))
        RiskSectionCard("Hypertension Risk", results.hypertension)
        Spacer(modifier = Modifier.height(16.dp))
        RiskSectionCard("Heart Disease Risk", results.heartDisease)
    }
}

@Composable
fun RiskSectionCard(title: String, prediction: RiskPrediction) {
    val levelColor = when (prediction.riskLevel) {
        "High" -> RoseAlert
        "Medium" -> AmberAlert
        else -> EmeraldAlert
    }
    val levelBg = when (prediction.riskLevel) {
        "High" -> RoseAlertBg
        "Medium" -> AmberAlertBg
        else -> EmeraldAlertBg
    }
    val levelBorder = when (prediction.riskLevel) {
        "High" -> RoseAlertBorder
        "Medium" -> AmberAlertBorder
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

            Spacer(modifier = Modifier.height(12.dp))

            // Percentage Bar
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
                        .background(SlateLight, shape = RoundedCornerShape(5.dp))
                )
                Spacer(modifier = Modifier.width(12.dp))
                Text(
                    text = "${prediction.riskPercentage}%",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = DarkNavy
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            // AI Confidence & Primary Insight
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "AI Confidence Score",
                    fontSize = 12.sp,
                    color = SlateMedium,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = "${prediction.confidenceScore}%",
                    fontSize = 12.sp,
                    color = DarkNavy,
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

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
                        color = DarkNavy.copy(alpha = 0.8f)
                    )
                }
            }
        }
    }
}

@Composable
fun ExplainableTabContent(results: PredictionResults) {
    var subTab by remember { mutableStateOf(0) }

    Column {
        Text(
            text = "Explainable AI Dashboard",
            fontSize = 18.sp,
            fontWeight = FontWeight.ExtraBold,
            color = DarkNavy
        )
        Text(
            text = "Understand the specific parameters shaping the artificial intelligence assessment.",
            fontSize = 12.sp,
            color = SlateMedium,
            modifier = Modifier.padding(bottom = 12.dp)
        )

        // Sub Navigation for specific conditions
        Row(
            modifier = Modifier.fillMaxWidth().background(Color(0xFFE2E8F0), shape = RoundedCornerShape(10.dp)).padding(4.dp),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            listOf("Diabetes", "Hypertension", "Heart Disease").forEachIndexed { idx, label ->
                val selected = subTab == idx
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .background(if (selected) Color.White else Color.Transparent, shape = RoundedCornerShape(8.dp))
                        .clickable { subTab = idx }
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

        Spacer(modifier = Modifier.height(16.dp))

        val selectedPrediction = when (subTab) {
            0 -> results.diabetes
            1 -> results.hypertension
            else -> results.heartDisease
        }

        Text(
            text = "Feature Importance & Explanations",
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp,
            color = DarkNavy,
            modifier = Modifier.padding(bottom = 12.dp)
        )

        selectedPrediction.contributingFactors.forEach { factor ->
            FeatureImportanceRow(factor.name, factor.weight, factor.color, factor.description)
            Spacer(modifier = Modifier.height(12.dp))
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
    val barColor = try {
        Color(android.graphics.Color.parseColor(colorHex))
    } catch (e: Exception) {
        MedicalTeal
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
                Text(
                    text = if (weight >= 0) "+$weight weight" else "$weight modifier",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (weight >= 0) RoseAlert else EmeraldAlert
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            // Percentage representation bar
            val weightRatio = Math.abs(weight) / 30f // normalize weight up to 30
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .background(SlateLight, shape = RoundedCornerShape(3.dp))
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .fillMaxWidth(fraction = weightRatio.coerceIn(0f, 1f))
                        .background(barColor, shape = RoundedCornerShape(3.dp))
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = description,
                fontSize = 11.sp,
                color = SlateMedium
            )
        }
    }
}
