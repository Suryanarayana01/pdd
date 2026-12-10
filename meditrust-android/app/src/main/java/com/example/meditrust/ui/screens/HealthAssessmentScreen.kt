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
    var heartRate by remember { mutableStateOf("") }
    var smokingStatus by remember { mutableStateOf("Never") }
    var exerciseFrequency by remember { mutableStateOf("Weekly") }
    val selectedSymptoms = remember { mutableStateListOf<String>() }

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

                    // Fasting Blood Sugar
                    AssessmentTextField(
                        label = "Fasting Blood Sugar (20-600 mg/dL)",
                        value = bloodSugar,
                        onValueChange = {
                            bloodSugar = it.replace("\\D".toRegex(), "")
                            validateField("bloodSugar", bloodSugar)
                        },
                        error = errors["bloodSugar"],
                        keyboardType = KeyboardType.Number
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
                            symptoms = selectedSymptoms.toList()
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
