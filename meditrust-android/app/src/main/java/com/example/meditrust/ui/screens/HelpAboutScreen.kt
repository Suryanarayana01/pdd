package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Info
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HelpAboutScreen(
    navController: NavController
) {
    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "Help & About",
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

            // Branding Section
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "MediTrust AI",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 24.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Explainable Artificial Intelligence for Predictive Healthcare",
                        fontSize = 12.sp,
                        color = SlateMedium,
                        fontWeight = FontWeight.Medium,
                        modifier = Modifier.padding(horizontal = 8.dp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Version 1.0.0",
                        fontSize = 11.sp,
                        color = MedicalTealDark,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            // Core Explanations
            Text(
                text = "Core Concepts",
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = DarkNavy,
                modifier = Modifier.padding(bottom = 10.dp)
            )

            ConceptCard(
                title = "Application Purpose",
                content = "MediTrust AI is designed to help patients monitor their cardiovascular and metabolic health indicators. By taking regular checks, patients are informed of potential risks early."
            )
            Spacer(modifier = Modifier.height(10.dp))
            ConceptCard(
                title = "Explainable AI (XAI)",
                content = "Unlike typical black-box model systems, MediTrust AI utilizes explainable features. It breaks down exactly which factors (e.g. Systolic Blood Pressure, BMI, Blood Sugar) contribute to the calculated risk percentages, and weights them accordingly."
            )

            Spacer(modifier = Modifier.height(20.dp))

            // FAQs accordion
            Text(
                text = "Frequently Asked Questions",
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = DarkNavy,
                modifier = Modifier.padding(bottom = 10.dp)
            )

            FaqItem("How is my risk calculated?", "Risks are calculated using clinical weights mapped to key patient data like fasting glucose, age, exercise habits, systolic blood pressure, BMI, and active symptoms.")
            Spacer(modifier = Modifier.height(8.dp))
            FaqItem("Is my data secure?", "Yes. All diagnostic metrics are saved directly on your device in secure local scoped repositories. No health details are sent to external servers.")
            Spacer(modifier = Modifier.height(8.dp))
            FaqItem("How do health reminders work?", "You can schedule custom reminders in the profile section. These leverage Android's system AlarmManager to notify you exactly at the configured time.")

            Spacer(modifier = Modifier.height(20.dp))

            // Help Support Contact Card
            Card(
                colors = CardDefaults.cardColors(containerColor = MedicalTealLight),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 20.dp)
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Info,
                        contentDescription = "Support",
                        tint = MedicalTealDark
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(
                            text = "Need Technical Support?",
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = DarkNavy
                        )
                        Text(
                            text = "Contact us at support@meditrustai.com",
                            fontSize = 12.sp,
                            color = MedicalTealDark,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            // Legal Warning
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFFFFECEF)),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 30.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Medical Disclaimer",
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        color = RoseAlert
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "The AI risk analyses and assistant guidelines are for informational, educational purposes only. They are not diagnostic determinations. Always consult a physician or licensed medical professional for clinical decisions.",
                        fontSize = 11.sp,
                        color = RoseAlert,
                        style = LocalTextStyle.current.copy(lineHeight = 15.sp)
                    )
                }
            }
        }
    }
}

@Composable
fun ConceptCard(
    title: String,
    content: String
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = title,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                color = DarkNavy
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = content,
                fontSize = 12.sp,
                color = SlateMedium,
                style = LocalTextStyle.current.copy(lineHeight = 16.sp)
            )
        }
    }
}

@Composable
fun FaqItem(
    question: String,
    answer: String
) {
    var expanded by remember { mutableStateOf(false) }

    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { expanded = !expanded }
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = question,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    color = DarkNavy,
                    modifier = Modifier.weight(1f)
                )
                Icon(
                    imageVector = if (expanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                    contentDescription = "Expand FAQ",
                    tint = SlateMedium
                )
            }

            if (expanded) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = answer,
                    fontSize = 12.sp,
                    color = SlateMedium,
                    style = LocalTextStyle.current.copy(lineHeight = 16.sp)
                )
            }
        }
    }
}
