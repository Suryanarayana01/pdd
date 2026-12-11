package com.example.meditrust.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.unit.toSize
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.platform.LocalDensity
import androidx.navigation.NavController
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.components.MediTrustHeader
import com.example.meditrust.ui.theme.*
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HealthAssessmentScreen(
    navController: NavController,
    authViewModel: AuthViewModel,
    healthViewModel: HealthViewModel
) {
    val scrollState = rememberScrollState()

    var age by remember { mutableStateOf("") }
    var gender by remember { mutableStateOf("") }
    var height by remember { mutableStateOf("") }
    var weight by remember { mutableStateOf("") }
    var bloodPressure by remember { mutableStateOf("") }
    var bloodSugar by remember { mutableStateOf("") }
    var glucoseType by remember { mutableStateOf("Fasting") }
    var heartRate by remember { mutableStateOf("") }
    var smokingStatus by remember { mutableStateOf("Never") }
    var exerciseFrequency by remember { mutableStateOf("Weekly") }
    val selectedSymptoms = remember { mutableStateListOf<String>() }

    // Mental Health, Mood & Behavioral Check-In
    var moodState by remember { mutableStateOf("Balanced / Neutral") }
    var stressLevel by remember { mutableStateOf(4) }
    var sleepHours by remember { mutableStateOf("7") }
    var sleepQuality by remember { mutableStateOf("Restful") }
    var socialEngagement by remember { mutableStateOf("Moderate") }
    var focusEnergy by remember { mutableStateOf("Moderate") }
    var behavioralTriggers by remember { mutableStateOf("") }

    // Optional Clinical & Laboratory Parameters
    var showOptionalLabs by remember { mutableStateOf(false) }
    var familyHistory by remember { mutableStateOf("") }
    var totalCholesterol by remember { mutableStateOf("") }
    var hdlCholesterol by remember { mutableStateOf("") }
    var ldlCholesterol by remember { mutableStateOf("") }
    var hba1c by remember { mutableStateOf("") }
    var serumCreatinine by remember { mutableStateOf("") }
    var egfr by remember { mutableStateOf("") }
    var uacr by remember { mutableStateOf("") }
    var spo2 by remember { mutableStateOf("") }
    var previousMedicalHistory by remember { mutableStateOf("") }
    var medicationHistory by remember { mutableStateOf("") }
    var strokeTiaHistory by remember { mutableStateOf(false) }
    var atrialFibrillationHistory by remember { mutableStateOf(false) }
    var respiratoryHistory by remember { mutableStateOf("") }

    var errors by remember { mutableStateOf<Map<String, String>>(emptyMap()) }
    var genderExpanded by remember { mutableStateOf(false) }
    var genderTextFieldSize by remember { mutableStateOf(Size.Zero) }

    fun validateField(field: String, value: String) {
        val newErrors = errors.toMutableMap()
        when (field) {
            "age" -> {
                val ageNum = value.toIntOrNull()
                if (value.isBlank()) {
                    newErrors["age"] = "Age is required"
                } else if (ageNum == null || ageNum < 1 || ageNum > 120) {
                    newErrors["age"] = "Age must be between 1 and 120"
                } else {
                    newErrors.remove("age")
                }
            }
            "height" -> {
                val heightNum = value.toDoubleOrNull()
                if (value.isBlank()) {
                    newErrors["height"] = "Height is required"
                } else if (heightNum == null || heightNum <= 30 || heightNum > 280) {
                    newErrors["height"] = "Height must be between 30 and 280 cm."
                } else {
                    newErrors.remove("height")
                }
            }
            "weight" -> {
                val weightNum = value.toDoubleOrNull()
                if (value.isBlank()) {
                    newErrors["weight"] = "Weight is required"
                } else if (weightNum == null || weightNum <= 1 || weightNum > 500) {
                    newErrors["weight"] = "Weight must be between 1 and 500 kg."
                } else {
                    newErrors.remove("weight")
                }
            }
            "bloodPressure" -> {
                val bpRegex = Regex("^\\d{2,3}/\\d{2,3}$")
                if (value.isBlank()) {
                    newErrors["bloodPressure"] = "Blood pressure is required"
                } else if (!bpRegex.matches(value)) {
                    newErrors["bloodPressure"] = "Format must be SYS/DIA (e.g., 120/80)"
                } else {
                    val parts = value.split("/")
                    val sys = parts.getOrNull(0)?.toIntOrNull() ?: 120
                    val dia = parts.getOrNull(1)?.toIntOrNull() ?: 80
                    if (sys < 70 || sys > 250 || dia < 40 || dia > 150) {
                        newErrors["bloodPressure"] = "Systolic: 70-250, Diastolic: 40-150 mmHg"
                    } else {
                        newErrors.remove("bloodPressure")
                    }
                }
            }
            "bloodSugar" -> {
                val sugarNum = value.toIntOrNull()
                if (value.isBlank()) {
                    newErrors["bloodSugar"] = "Blood sugar is required"
                } else if (sugarNum == null || sugarNum < 20) {
                    newErrors["bloodSugar"] = "Fasting blood sugar must be at least 20 mg/dL."
                } else if (sugarNum > 600) {
                    newErrors["bloodSugar"] = "Fasting blood sugar cannot exceed 600 mg/dL."
                } else {
                    newErrors.remove("bloodSugar")
                }
            }
            "heartRate" -> {
                val hrNum = value.toIntOrNull()
                if (value.isBlank()) {
                    newErrors["heartRate"] = "Heart rate is required"
                } else if (hrNum == null || hrNum < 30) {
                    newErrors["heartRate"] = "Resting heart rate must be at least 30 bpm."
                } else if (hrNum > 220) {
                    newErrors["heartRate"] = "Resting heart rate cannot exceed 220 bpm."
                } else {
                    newErrors.remove("heartRate")
                }
            }
        }
        errors = newErrors
    }

    val symptomsList = listOf(
        "Headache",
        "Fever",
        "Fatigue",
        "Nausea",
        "Shortness of Breath",
        "Dizziness",
        "Chest Pain",
        "Frequent Urination",
        "Excessive Thirst",
        "Blurred Vision",
        "Unexplained Weight Loss",
        "Slow-Healing Wounds",
        "Tingling or Numbness",
        "Palpitations",
        "Swelling in Legs or Ankles",
        "Sweating or Cold Sweats",
        "Persistent Cough",
        "Sore Throat",
        "Body Aches",
        "Joint Pain",
        "Abdominal Pain",
        "Loss of Appetite",
        "Vomiting",
        "Difficulty Sleeping (Insomnia)"
    )

    fun validateForm(): Boolean {
        val newErrors = mutableMapOf<String, String>()

        // Gender validation
        if (gender.isBlank()) {
            newErrors["gender"] = "Please select your gender."
        }

        // Age validation
        val ageNum = age.toIntOrNull()
        if (age.isBlank()) {
            newErrors["age"] = "Age is required"
        } else if (ageNum == null || ageNum < 1 || ageNum > 120) {
            newErrors["age"] = "Age must be between 1 and 120"
        }

        // Height validation
        val heightNum = height.toDoubleOrNull()
        if (height.isBlank()) {
            newErrors["height"] = "Height is required"
        } else if (heightNum == null || heightNum <= 0) {
            newErrors["height"] = "Height must be greater than 0"
        }

        // Weight validation
        val weightNum = weight.toDoubleOrNull()
        if (weight.isBlank()) {
            newErrors["weight"] = "Weight is required"
        } else if (weightNum == null || weightNum <= 0) {
            newErrors["weight"] = "Weight must be greater than 0"
        }

        // BP validation
        val bpRegex = Regex("^\\d{2,3}/\\d{2,3}$")
        if (bloodPressure.isBlank()) {
            newErrors["bloodPressure"] = "Blood pressure is required"
        } else if (!bpRegex.matches(bloodPressure)) {
            newErrors["bloodPressure"] = "Format must be SYS/DIA (e.g., 120/80)"
        }

        // Blood Sugar validation
        val sugarNum = bloodSugar.toIntOrNull()
        if (bloodSugar.isBlank()) {
            newErrors["bloodSugar"] = "Blood sugar is required"
        } else if (sugarNum == null || sugarNum < 20) {
            newErrors["bloodSugar"] = "Fasting blood sugar must be at least 20 mg/dL."
        } else if (sugarNum > 600) {
            newErrors["bloodSugar"] = "Fasting blood sugar cannot exceed 600 mg/dL."
        }

        // Heart Rate validation
        val hrNum = heartRate.toIntOrNull()
        if (heartRate.isBlank()) {
            newErrors["heartRate"] = "Heart rate is required"
        } else if (hrNum == null || hrNum < 30) {
            newErrors["heartRate"] = "Resting heart rate must be at least 30 bpm."
        } else if (hrNum > 220) {
            newErrors["heartRate"] = "Resting heart rate cannot exceed 220 bpm."
        }

        // Optional lab measurement range validation (only when non-blank)
        val optRanges = listOf(
            Triple("totalCholesterol", "Total Cholesterol", 50.0..600.0),
            Triple("hdlCholesterol", "HDL Cholesterol", 10.0..150.0),
            Triple("ldlCholesterol", "LDL Cholesterol", 20.0..450.0),
            Triple("hba1c", "HbA1c", 3.0..20.0),
            Triple("serumCreatinine", "Serum Creatinine", 0.2..20.0),
            Triple("egfr", "eGFR", 2.0..160.0),
            Triple("uacr", "UACR", 0.0..5000.0),
            Triple("spo2", "SpO2", 50.0..100.0)
        )
        val optValues = mapOf(
            "totalCholesterol" to totalCholesterol,
            "hdlCholesterol" to hdlCholesterol,
            "ldlCholesterol" to ldlCholesterol,
            "hba1c" to hba1c,
            "serumCreatinine" to serumCreatinine,
            "egfr" to egfr,
            "uacr" to uacr,
            "spo2" to spo2
        )
        for ((key, label, range) in optRanges) {
            val raw = optValues[key]?.trim().orEmpty()
            if (raw.isNotEmpty()) {
                val v = raw.toDoubleOrNull()
                if (v == null || v !in range) {
                    newErrors[key] = "$label must be between ${range.start} and ${range.endInclusive}."
                    showOptionalLabs = true
                }
            }
        }

        errors = newErrors
        return newErrors.isEmpty()
    }

    Scaffold(
        topBar = {
            MediTrustHeader(
                navController = navController,
                authViewModel = authViewModel,
                healthViewModel = healthViewModel
            )
        },
        bottomBar = {
            BottomNavigation(navController = navController, activeRoute = Screen.HealthAssessment.route)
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
                text = "Health Assessment",
                fontSize = 24.sp,
                fontWeight = FontWeight.ExtraBold,
                color = DarkNavy
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "Complete this form to get a personalized AI health prediction.",
                fontSize = 13.sp,
                color = SlateMedium
            )

            Spacer(modifier = Modifier.height(20.dp))

            // Section 1: Basic Details
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Basic Details",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    // Age
                    AssessmentTextField(
                        label = "Age (1-120)",
                        value = age,
                        onValueChange = {
                            age = it.replace("\\D".toRegex(), "")
                            validateField("age", age)
                        },
                        error = errors["age"],
                        keyboardType = KeyboardType.Number
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Gender Dropdown Picker
                    Text(
                        text = "Gender",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateMedium,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                    Box(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = gender,
                            placeholder = { Text("Select gender") },
                            onValueChange = {},
                            readOnly = true,
                            trailingIcon = {
                                Icon(
                                    imageVector = Icons.Default.ArrowDropDown,
                                    contentDescription = "Dropdown",
                                    modifier = Modifier.clickable { genderExpanded = true },
                                    tint = MedicalTeal
                                )
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = DarkNavy,
                                unfocusedTextColor = SlateDark,
                                focusedPlaceholderColor = SlateMedium,
                                unfocusedPlaceholderColor = SlateMedium,
                                focusedLabelColor = MedicalTeal,
                                unfocusedLabelColor = SlateMedium,
                                cursorColor = MedicalTeal,
                                focusedBorderColor = if (errors["gender"] != null) Color(0xFFF43F5E) else MedicalTeal,
                                unfocusedBorderColor = if (errors["gender"] != null) Color(0xFFFECDD3) else Color(0xFFCBD5E1),
                                focusedContainerColor = if (errors["gender"] != null) Color(0xFFFEF2F2) else Color.Transparent,
                                unfocusedContainerColor = Color.Transparent
                            ),
                            modifier = Modifier
                                .fillMaxWidth()
                                .onGloballyPositioned { coordinates ->
                                    genderTextFieldSize = coordinates.size.toSize()
                                }
                                .clickable { genderExpanded = true }
                        )
                        MaterialTheme(
                            colorScheme = MaterialTheme.colorScheme.copy(
                                surface = Color.White
                            ),
                            shapes = MaterialTheme.shapes.copy(
                                extraSmall = RoundedCornerShape(12.dp)
                            )
                        ) {
                            DropdownMenu(
                                expanded = genderExpanded,
                                onDismissRequest = { genderExpanded = false },
                                modifier = Modifier
                                    .width(with(LocalDensity.current) { genderTextFieldSize.width.toDp() })
                                    .background(Color.White)
                            ) {
                                val isMaleSelected = gender == "Male"
                                DropdownMenuItem(
                                    text = { Text("Male", color = if (isMaleSelected) MedicalTeal else DarkNavy, fontWeight = if (isMaleSelected) FontWeight.Bold else FontWeight.Normal) },
                                    onClick = {
                                        gender = "Male"
                                        genderExpanded = false
                                    },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(if (isMaleSelected) Color(0xFFE6FFFA) else Color.White)
                                )
                                val isFemaleSelected = gender == "Female"
                                DropdownMenuItem(
                                    text = { Text("Female", color = if (isFemaleSelected) MedicalTeal else DarkNavy, fontWeight = if (isFemaleSelected) FontWeight.Bold else FontWeight.Normal) },
                                    onClick = {
                                        gender = "Female"
                                        genderExpanded = false
                                    },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(if (isFemaleSelected) Color(0xFFE6FFFA) else Color.White)
                                )
                                val isOtherSelected = gender == "Other"
                                DropdownMenuItem(
                                    text = { Text("Other", color = if (isOtherSelected) MedicalTeal else DarkNavy, fontWeight = if (isOtherSelected) FontWeight.Bold else FontWeight.Normal) },
                                    onClick = {
                                        gender = "Other"
                                        genderExpanded = false
                                    },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(if (isOtherSelected) Color(0xFFE6FFFA) else Color.White)
                                )
                            }
                        }
                    }
                    if (errors["gender"] != null) {
                        Text(
                            text = errors["gender"] ?: "",
                            color = Color(0xFFF43F5E),
                            fontSize = 11.sp,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Height
                    AssessmentTextField(
                        label = "Height (cm)",
                        value = height,
                        onValueChange = {
                            height = it.replace("[^\\d.]".toRegex(), "")
                            validateField("height", height)
                        },
                        error = errors["height"],
                        keyboardType = KeyboardType.Number
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Weight
                    AssessmentTextField(
                        label = "Weight (kg)",
                        value = weight,
                        onValueChange = {
                            weight = it.replace("[^\\d.]".toRegex(), "")
                            validateField("weight", weight)
                        },
                        error = errors["weight"],
                        keyboardType = KeyboardType.Number
                    )

                    val liveBmi = com.example.meditrust.utils.ClinicalEvaluation.computeBmi(height, weight)
                    if (liveBmi != null) {
                        val who = com.example.meditrust.utils.ClinicalEvaluation.classifyBmiWho(liveBmi)
                        Spacer(modifier = Modifier.height(10.dp))
                        Surface(
                            color = MedicalTealLight,
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "Calculated BMI: ${String.format(java.util.Locale.US, "%.1f", liveBmi)} kg/m2 — ${who.category} (${who.source})",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = MedicalTealDark,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp)
                            )
                        }
                    }
                }
            }

            // Section 2: Health Metrics
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Health Metrics & Lifestyle",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    // Blood Pressure with auto format
                    AssessmentTextField(
                        label = "Blood Pressure (SYS/DIA)",
                        value = bloodPressure,
                        onValueChange = {
                            bloodPressure = formatBloodPressure(it, bloodPressure)
                            validateField("bloodPressure", bloodPressure)
                        },
                        error = errors["bloodPressure"],
                        keyboardType = KeyboardType.Text
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Fasting vs Random Blood Sugar
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Glucose Type:",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = SlateMedium
                        )
                        listOf("Fasting", "Random").forEach { gOption ->
                            val isSel = glucoseType == gOption
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (isSel) MedicalTealLight else Color(0xFFF8FAFC),
                                border = BorderStroke(1.dp, if (isSel) MedicalTeal else Color(0xFFCBD5E1)),
                                modifier = Modifier.clickable { glucoseType = gOption }
                            ) {
                                Text(
                                    text = gOption,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isSel) MedicalTealDark else SlateMedium,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                    AssessmentTextField(
                        label = "$glucoseType Blood Sugar (20-600 mg/dL)",
                        value = bloodSugar,
                        onValueChange = {
                            bloodSugar = it.replace("\\D".toRegex(), "")
                            validateField("bloodSugar", bloodSugar)
                        },
                        error = errors["bloodSugar"],
                        keyboardType = KeyboardType.Number
                    )
                    Text(
                        text = if (glucoseType == "Random") {
                            "ADA Random ref: < 140 mg/dL normal; >= 200 mg/dL elevated."
                        } else {
                            "ADA Fasting ref: 70-99 mg/dL normal; 100-125 impaired; >= 126 diabetic range."
                        },
                        fontSize = 10.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(top = 2.dp)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Resting Heart Rate
                    AssessmentTextField(
                        label = "Resting Heart Rate (30-220 bpm)",
                        value = heartRate,
                        onValueChange = {
                            heartRate = it.replace("\\D".toRegex(), "")
                            validateField("heartRate", heartRate)
                        },
                        error = errors["heartRate"],
                        keyboardType = KeyboardType.Number
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Smoking Status Dropdown
                    var smokingExpanded by remember { mutableStateOf(false) }
                    Text(
                        text = "Smoking Status",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateMedium,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                    Box(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = smokingStatus,
                            onValueChange = {},
                            readOnly = true,
                            trailingIcon = {
                                Icon(
                                    imageVector = Icons.Default.ArrowDropDown,
                                    contentDescription = "Dropdown",
                                    tint = MedicalTeal
                                )
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = DarkNavy,
                                unfocusedTextColor = DarkNavy,
                                focusedBorderColor = MedicalTeal,
                                unfocusedBorderColor = Color(0xFFCBD5E1),
                                focusedContainerColor = Color.White,
                                unfocusedContainerColor = Color.White,
                                focusedTrailingIconColor = MedicalTeal,
                                unfocusedTrailingIconColor = MedicalTeal
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .clickable { smokingExpanded = true }
                        )
                        DropdownMenu(
                            expanded = smokingExpanded,
                            onDismissRequest = { smokingExpanded = false },
                            modifier = Modifier
                                .fillMaxWidth(0.85f)
                                .background(Color.White)
                        ) {
                            val smokingOptions = listOf(
                                "Never" to "Has never smoked.",
                                "Former" to "Smoked previously but has quit.",
                                "Current" to "Currently smokes."
                            )
                            smokingOptions.forEach { (opt, desc) ->
                                val isSelected = smokingStatus == opt
                                DropdownMenuItem(
                                    text = {
                                        Column(modifier = Modifier.padding(vertical = 4.dp)) {
                                            Text(
                                                text = opt,
                                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.SemiBold,
                                                color = if (isSelected) MedicalTeal else DarkNavy,
                                                fontSize = 14.sp
                                            )
                                            Text(
                                                text = desc,
                                                fontSize = 11.sp,
                                                color = SlateMedium
                                            )
                                        }
                                    },
                                    onClick = {
                                        smokingStatus = opt
                                        smokingExpanded = false
                                    },
                                    modifier = Modifier.background(if (isSelected) Color(0xFFF0FDFA) else Color.White)
                                )
                            }
                        }
                    }
                    Text(
                        text = when (smokingStatus) {
                            "Never" -> "Has never smoked."
                            "Former" -> "Smoked previously but has quit."
                            "Current" -> "Currently smokes."
                            else -> "Select your smoking history"
                        },
                        fontSize = 11.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(start = 4.dp, top = 2.dp)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Exercise Frequency Dropdown
                    var exerciseExpanded by remember { mutableStateOf(false) }
                    Text(
                        text = "Exercise Frequency",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateMedium,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                    Box(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = exerciseFrequency,
                            onValueChange = {},
                            readOnly = true,
                            trailingIcon = {
                                Icon(
                                    imageVector = Icons.Default.ArrowDropDown,
                                    contentDescription = "Dropdown",
                                    tint = MedicalTeal
                                )
                            },
                            shape = RoundedCornerShape(10.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = DarkNavy,
                                unfocusedTextColor = DarkNavy,
                                focusedBorderColor = MedicalTeal,
                                unfocusedBorderColor = Color(0xFFCBD5E1),
                                focusedContainerColor = Color.White,
                                unfocusedContainerColor = Color.White,
                                focusedTrailingIconColor = MedicalTeal,
                                unfocusedTrailingIconColor = MedicalTeal
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .clickable { exerciseExpanded = true }
                        )
                        DropdownMenu(
                            expanded = exerciseExpanded,
                            onDismissRequest = { exerciseExpanded = false },
                            modifier = Modifier
                                .fillMaxWidth(0.85f)
                                .background(Color.White)
                        ) {
                            val exerciseOptions = listOf(
                                "Never" to "No regular exercise or sedentary routine",
                                "Rarely" to "Less than once per week",
                                "Weekly" to "1 to 2 times per week",
                                "3–5 times per week" to "Moderate regular workouts",
                                "Daily" to "Active physical workout every day"
                            )
                            exerciseOptions.forEach { (opt, desc) ->
                                val isSelected = exerciseFrequency == opt
                                DropdownMenuItem(
                                    text = {
                                        Column(modifier = Modifier.padding(vertical = 4.dp)) {
                                            Text(
                                                text = opt,
                                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.SemiBold,
                                                color = if (isSelected) MedicalTeal else DarkNavy,
                                                fontSize = 14.sp
                                            )
                                            Text(
                                                text = desc,
                                                fontSize = 11.sp,
                                                color = SlateMedium
                                            )
                                        }
                                    },
                                    onClick = {
                                        exerciseFrequency = opt
                                        exerciseExpanded = false
                                    },
                                    modifier = Modifier.background(if (isSelected) Color(0xFFF0FDFA) else Color.White)
                                )
                            }
                        }
                    }
                    Text(
                        text = when (exerciseFrequency) {
                            "Never" -> "No regular exercise or sedentary routine"
                            "Rarely" -> "Less than once per week"
                            "Weekly" -> "1 to 2 times per week"
                            "3–5 times per week" -> "Moderate regular workouts"
                            "Daily" -> "Active physical workout every day"
                            else -> "Select your activity frequency"
                        },
                        fontSize = 11.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(start = 4.dp, top = 2.dp)
                    )
                }
            }

            // Section 2B: Real-Time Mental Wellness, Mood & Behavioral Check-In
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 20.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Mood, Stress & Behavioral Check-In",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = DarkNavy
                    )
                    Text(
                        text = "Real-time MindTrack mental wellness monitoring synced with your profile",
                        fontSize = 11.sp,
                        color = SlateMedium,
                        modifier = Modifier.padding(bottom = 12.dp)
                    )

                    Text("Current Mood State", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = SlateMedium)
                    Spacer(modifier = Modifier.height(6.dp))
                    val moodOptions = listOf(
                        "Calm & Positive", "Balanced / Neutral", "Stressed / Overwhelmed",
                        "Anxious / Restless", "Low / Depressed", "Irritable / Exhausted"
                    )
                    moodOptions.chunked(2).forEach { pair ->
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            pair.forEach { m ->
                                val active = moodState == m
                                OutlinedButton(
                                    onClick = { moodState = m },
                                    colors = ButtonDefaults.outlinedButtonColors(
                                        containerColor = if (active) MedicalTeal else Color.White,
                                        contentColor = if (active) Color.White else DarkNavy
                                    ),
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 6.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(m, fontSize = 11.sp, maxLines = 1)
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Perceived Stress Level: $stressLevel / 10",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                    Slider(
                        value = stressLevel.toFloat(),
                        onValueChange = { stressLevel = it.toInt().coerceIn(1, 10) },
                        valueRange = 1f..10f,
                        steps = 8,
                        colors = SliderDefaults.colors(thumbColor = MedicalTeal, activeTrackColor = MedicalTeal)
                    )

                    AssessmentTextField(
                        label = "Sleep Duration (hours / night)",
                        value = sleepHours,
                        onValueChange = { sleepHours = it.replace("[^\\d.]".toRegex(), "") },
                        error = null,
                        keyboardType = KeyboardType.Number
                    )
                    Spacer(modifier = Modifier.height(10.dp))

                    Text("Sleep Quality", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = SlateMedium)
                    Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Restful", "Light / Fragmented", "Poor / Insomnia").forEach { sq ->
                            val active = sleepQuality == sq
                            OutlinedButton(
                                onClick = { sleepQuality = sq },
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = if (active) MedicalTealLight else Color.White,
                                    contentColor = if (active) MedicalTealDark else SlateDark
                                ),
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 6.dp, vertical = 4.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(sq.substringBefore(" /"), fontSize = 10.5.sp, maxLines = 1)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Social Engagement & Focus", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = SlateMedium)
                    Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Active & Connected", "Moderate", "Withdrawn / Isolated").forEach { soc ->
                            val active = socialEngagement == soc
                            OutlinedButton(
                                onClick = { socialEngagement = soc },
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = if (active) MedicalTealLight else Color.White,
                                    contentColor = if (active) MedicalTealDark else SlateDark
                                ),
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 6.dp, vertical = 4.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(soc.substringBefore(" &").substringBefore(" /"), fontSize = 10.5.sp, maxLines = 1)
                            }
                        }
                    }
                    Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("High Focus & Energy", "Moderate", "Low Motivation / Brain Fog").forEach { foc ->
                            val active = focusEnergy == foc
                            OutlinedButton(
                                onClick = { focusEnergy = foc },
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = if (active) MedicalTealLight else Color.White,
                                    contentColor = if (active) MedicalTealDark else SlateDark
                                ),
                                shape = RoundedCornerShape(8.dp),
                                contentPadding = PaddingValues(horizontal = 6.dp, vertical = 4.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(foc.substringBefore(" /").substringBefore(" &"), fontSize = 10.5.sp, maxLines = 1)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    OutlinedTextField(
                        value = behavioralTriggers,
                        onValueChange = { behavioralTriggers = it },
                        label = { Text("Behavioral Triggers / Notes (Optional)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(10.dp))
                    Text("Mental & Behavioral Indicators", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = SlateMedium)
                    listOf(
                        "Persistent Sadness or Hopelessness",
                        "Excessive Worry or Panic",
                        "Loss of Interest (Anhedonia)",
                        "Emotional Exhaustion / Burnout",
                        "Difficulty Concentrating",
                        "Social Withdrawal",
                        "Self-Harm or Crisis Thoughts"
                    ).forEach { indicator ->
                        val checked = selectedSymptoms.contains(indicator)
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    if (checked) selectedSymptoms.remove(indicator) else selectedSymptoms.add(indicator)
                                }
                        ) {
                            Checkbox(
                                checked = checked,
                                onCheckedChange = {
                                    if (checked) selectedSymptoms.remove(indicator) else selectedSymptoms.add(indicator)
                                },
                                colors = CheckboxDefaults.colors(checkedColor = MedicalTeal)
                            )
                            Text(indicator, fontSize = 12.sp, color = DarkNavy)
                        }
                    }
                }
            }

            // Section 3: Current Symptoms
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Current Symptoms",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = DarkNavy
                            )
                            Text(
                                text = "Select one or more symptoms if applicable",
                                fontSize = 11.sp,
                                color = SlateMedium
                            )
                        }
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(
                                color = MedicalTealLight,
                                shape = RoundedCornerShape(999.dp)
                            ) {
                                Text(
                                    text = "${selectedSymptoms.size} selected",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MedicalTealDark,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                            if (selectedSymptoms.isNotEmpty()) {
                                TextButton(
                                    onClick = { selectedSymptoms.clear() },
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp)
                                ) {
                                    Text(
                                        text = "Clear",
                                        fontSize = 11.sp,
                                        color = RoseAlert,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(12.dp))

                    symptomsList.chunked(2).forEach { rowSymptoms ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(bottom = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            rowSymptoms.forEach { symptom ->
                                val isChecked = selectedSymptoms.contains(symptom)
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (isChecked) MedicalTealLight else Color(0xFFF8FAFC),
                                    border = BorderStroke(
                                        1.dp,
                                        if (isChecked) MedicalTeal else Color(0xFFE2E8F0)
                                    ),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clickable {
                                            if (isChecked) {
                                                selectedSymptoms.remove(symptom)
                                            } else {
                                                selectedSymptoms.add(symptom)
                                            }
                                        }
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp)
                                    ) {
                                        Checkbox(
                                            checked = isChecked,
                                            onCheckedChange = { checked ->
                                                if (checked == true) {
                                                    if (!selectedSymptoms.contains(symptom)) {
                                                        selectedSymptoms.add(symptom)
                                                    }
                                                } else {
                                                    selectedSymptoms.remove(symptom)
                                                }
                                            },
                                            colors = CheckboxDefaults.colors(checkedColor = MedicalTeal),
                                            modifier = Modifier.size(20.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text(
                                            text = symptom,
                                            fontSize = 12.sp,
                                            lineHeight = 15.sp,
                                            color = DarkNavy,
                                            fontWeight = if (isChecked) FontWeight.SemiBold else FontWeight.Normal
                                        )
                                    }
                                }
                            }
                            if (rowSymptoms.size == 1) {
                                Spacer(modifier = Modifier.weight(1f))
                            }
                        }
                    }
                }
            }

            // Section 4: Optional Clinical & Laboratory Parameters
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showOptionalLabs = !showOptionalLabs },
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Optional Clinical & Lab Parameters",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = DarkNavy
                            )
                            Text(
                                text = if (showOptionalLabs) "Leave blank if unavailable (missing values are never treated as 0)" else "Tap to add cholesterol, HbA1c, kidney labs, SpO2, or history",
                                fontSize = 11.sp,
                                color = SlateMedium
                            )
                        }
                        Icon(
                            imageVector = Icons.Default.ArrowDropDown,
                            contentDescription = "Toggle Optional Labs",
                            tint = MedicalTeal
                        )
                    }

                    if (showOptionalLabs) {
                        Spacer(modifier = Modifier.height(12.dp))
                        AssessmentTextField("Total Cholesterol (mg/dL, ref <200)", totalCholesterol, { totalCholesterol = it }, errors["totalCholesterol"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("HDL Cholesterol (mg/dL, ref >=40/50)", hdlCholesterol, { hdlCholesterol = it }, errors["hdlCholesterol"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("LDL Cholesterol (mg/dL, ref <100)", ldlCholesterol, { ldlCholesterol = it }, errors["ldlCholesterol"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("HbA1c (%, ref <5.7%)", hba1c, { hba1c = it }, errors["hba1c"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("Serum Creatinine (mg/dL, ref 0.6-1.3)", serumCreatinine, { serumCreatinine = it }, errors["serumCreatinine"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("eGFR (mL/min/1.73m2, ref >=90)", egfr, { egfr = it }, errors["egfr"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("UACR (mg/g, ref <30)", uacr, { uacr = it }, errors["uacr"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("Oxygen Saturation SpO2 (%, ref 95-100%)", spo2, { spo2 = it }, errors["spo2"], KeyboardType.Decimal)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("Family History (e.g. Diabetes, Hypertension)", familyHistory, { familyHistory = it }, null, KeyboardType.Text)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("Previous Medical History", previousMedicalHistory, { previousMedicalHistory = it }, null, KeyboardType.Text)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("Medication History", medicationHistory, { medicationHistory = it }, null, KeyboardType.Text)
                        Spacer(modifier = Modifier.height(8.dp))
                        AssessmentTextField("Respiratory History (Asthma, COPD, Dust)", respiratoryHistory, { respiratoryHistory = it }, null, KeyboardType.Text)
                        Spacer(modifier = Modifier.height(8.dp))

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth().clickable { strokeTiaHistory = !strokeTiaHistory }
                        ) {
                            Checkbox(checked = strokeTiaHistory, onCheckedChange = { strokeTiaHistory = it }, colors = CheckboxDefaults.colors(checkedColor = MedicalTeal))
                            Text("Previous Stroke or TIA History", fontSize = 12.sp, color = DarkNavy)
                        }
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth().clickable { atrialFibrillationHistory = !atrialFibrillationHistory }
                        ) {
                            Checkbox(checked = atrialFibrillationHistory, onCheckedChange = { atrialFibrillationHistory = it }, colors = CheckboxDefaults.colors(checkedColor = MedicalTeal))
                            Text("Atrial Fibrillation (AFib) History", fontSize = 12.sp, color = DarkNavy)
                        }
                    }
                }
            }

            // Submit Button
            Button(
                onClick = {
                    if (validateForm()) {
                        val data = AssessmentData(
                            age = age,
                            gender = gender,
                            height = height,
                            weight = weight,
                            bloodPressure = bloodPressure,
                            bloodSugar = bloodSugar,
                            heartRate = heartRate,
                            smokingStatus = smokingStatus,
                            exerciseFrequency = exerciseFrequency,
                            symptoms = selectedSymptoms.toList(),
                            glucoseType = glucoseType,
                            familyHistory = familyHistory.trim(),
                            totalCholesterol = totalCholesterol.trim(),
                            hdlCholesterol = hdlCholesterol.trim(),
                            ldlCholesterol = ldlCholesterol.trim(),
                            hba1c = hba1c.trim(),
                            serumCreatinine = serumCreatinine.trim(),
                            egfr = egfr.trim(),
                            uacr = uacr.trim(),
                            spo2 = spo2.trim(),
                            previousMedicalHistory = previousMedicalHistory.trim(),
                            medicationHistory = medicationHistory.trim(),
                            strokeTiaHistory = strokeTiaHistory,
                            atrialFibrillationHistory = atrialFibrillationHistory,
                            respiratoryHistory = respiratoryHistory.trim(),
                            moodState = moodState,
                            stressLevel = stressLevel,
                            sleepHours = sleepHours.ifBlank { "7" },
                            sleepQuality = sleepQuality,
                            socialEngagement = socialEngagement,
                            focusEnergy = focusEnergy,
                            behavioralTriggers = behavioralTriggers.trim()
                        )
                        healthViewModel.submitAssessment(data)
                        navController.navigate(Screen.AIHost.route)
                    }
                },
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
            ) {
                Text("Generate AI Prediction", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color.White)
            }

            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AssessmentTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    error: String?,
    keyboardType: KeyboardType
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold,
            color = SlateMedium,
            modifier = Modifier.padding(bottom = 4.dp)
        )
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            singleLine = true,
            shape = RoundedCornerShape(10.dp),
            isError = error != null,
            keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = DarkNavy,
                unfocusedTextColor = SlateDark,
                focusedPlaceholderColor = SlateMedium,
                unfocusedPlaceholderColor = SlateMedium,
                focusedLabelColor = MedicalTeal,
                unfocusedLabelColor = SlateMedium,
                cursorColor = MedicalTeal,
                focusedBorderColor = MedicalTeal,
                unfocusedBorderColor = Color(0xFFCBD5E1),
                errorBorderColor = Color(0xFFF43F5E),
                errorContainerColor = Color(0xFFFEF2F2)
            ),
            modifier = Modifier.fillMaxWidth()
        )
        if (error != null) {
            Text(
                text = error,
                color = Color(0xFFF43F5E),
                fontSize = 11.sp,
                modifier = Modifier.padding(top = 4.dp)
            )
        }
    }
}

fun formatBloodPressure(value: String, oldValue: String): String {
    // If deleting the slash
    if (oldValue.endsWith("/") && value.length < oldValue.length && !value.endsWith("/")) {
        val parts = oldValue.split("/")
        val sysPart = parts.firstOrNull()?.replace("\\D".toRegex(), "") ?: ""
        return if (sysPart.isNotEmpty()) sysPart.dropLast(1) else ""
    }

    var clean = value.replace("[^\\d/]".toRegex(), "")
    if (!clean.contains("/") && clean.length > 3) {
        clean = clean.take(3) + "/" + clean.drop(3)
    }

    val parts = clean.split("/")
    val sys = if (parts.isNotEmpty()) parts[0].replace("\\D".toRegex(), "").take(3) else ""
    val dia = if (parts.size > 1) parts.drop(1).joinToString("").replace("\\D".toRegex(), "").take(3) else ""

    if (parts.size == 1) {
        return if (sys.length == 3) "$sys/" else sys
    }
    return "$sys/$dia"
}
