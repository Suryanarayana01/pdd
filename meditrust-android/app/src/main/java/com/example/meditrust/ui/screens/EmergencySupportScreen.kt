package com.example.meditrust.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EmergencySupportScreen(
    navController: NavController
) {
    val context = LocalContext.current
    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "Emergency Support",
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
                .verticalScroll(scrollState),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            // Critical Alert Card
            Card(
                colors = CardDefaults.cardColors(containerColor = RoseAlertBg),
                border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(RoseAlertBorder)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 20.dp)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(
                        imageVector = Icons.Default.Warning,
                        contentDescription = "Warning",
                        tint = RoseAlert,
                        modifier = Modifier.size(48.dp)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Medical Emergency Warning",
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 18.sp,
                        color = RoseAlert,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "If you or someone nearby is experiencing life-threatening symptoms, seek immediate professional medical attention. Do NOT delay care.",
                        fontSize = 13.sp,
                        color = DarkNavy,
                        textAlign = TextAlign.Center,
                        fontWeight = FontWeight.Bold,
                        style = LocalTextStyle.current.copy(lineHeight = 18.sp)
                    )
                }
            }

            // Quick Call Dialer Card
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 20.dp)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Instant Contact",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Press the button below to open your phone dialer for national medical emergency support.",
                        fontSize = 12.sp,
                        color = SlateMedium,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Button(
                        onClick = {
                            val intent = Intent(Intent.ACTION_DIAL).apply {
                                data = Uri.parse("tel:112")
                            }
                            context.startActivity(intent)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = RoseAlert),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(50.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(imageVector = Icons.Default.Phone, contentDescription = "Call", tint = Color.White)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Dial Emergency Services (112)", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                        }
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    OutlinedButton(
                        onClick = {
                            val intent = Intent(Intent.ACTION_DIAL).apply {
                                data = Uri.parse("tel:14416")
                            }
                            context.startActivity(intent)
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(imageVector = Icons.Default.Phone, contentDescription = "Call Tele-MANAS", tint = MedicalTealDark)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                "Call Mental Health Helpline (14416)",
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp,
                                color = MedicalTealDark
                            )
                        }
                    }
                }
            }

            // Critical Symptoms Checklist
            Text(
                text = "Recognizing Critical Symptoms",
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                color = DarkNavy,
                modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)
            )

            SymptomInfoRow("Chest Pain / Pressure", "Uncomfortable pressure, squeezing, or pain in the center of your chest.")
            Spacer(modifier = Modifier.height(10.dp))
            SymptomInfoRow("Breathing Difficulties", "Sudden shortness of breath, gasping, or feeling like you cannot breathe.")
            Spacer(modifier = Modifier.height(10.dp))
            SymptomInfoRow("Sudden Weakness / Numbness", "Weakness or numbness in the face, arm, or leg, especially on one side of the body.")
            Spacer(modifier = Modifier.height(10.dp))
            SymptomInfoRow("Speech Obstacles", "Sudden slurred speech, confusion, or difficulty understanding spoken words.")
            Spacer(modifier = Modifier.height(10.dp))
            SymptomInfoRow("Severe Loss of Balance", "Sudden dizziness, loss of balance, trouble walking, or severe headache.")

            Spacer(modifier = Modifier.height(30.dp))
        }
    }
}

@Composable
fun SymptomInfoRow(
    title: String,
    description: String
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.Top
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .padding(top = 4.dp)
                    .background(RoseAlert, shape = RoundedCornerShape(4.dp))
            )
            Spacer(modifier = Modifier.width(12.dp))
            Column {
                Text(
                    text = title,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    color = DarkNavy
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = description,
                    fontSize = 11.sp,
                    color = SlateMedium,
                    style = LocalTextStyle.current.copy(lineHeight = 15.sp)
                )
            }
        }
    }
}
