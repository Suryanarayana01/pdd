package com.example.meditrust.ui.screens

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
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.DarkNavy
import com.example.meditrust.ui.theme.MedicalTeal
import com.example.meditrust.ui.theme.SlateDark
import com.example.meditrust.ui.theme.SlateMedium
import com.example.meditrust.ui.theme.mediTrustTextFieldColors
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel


@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RegisterScreen(
    navController: NavController,
    authViewModel: AuthViewModel,
    healthViewModel: HealthViewModel
) {
    // Patient registration fields
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var passwordVisible by remember { mutableStateOf(false) }

    var age by remember { mutableStateOf("") }
    var gender by remember { mutableStateOf("Male") }
    var bloodGroup by remember { mutableStateOf("O+") }

    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }

    val passwordChecks = authViewModel.checkPasswordStrength(password, name, email)
    val scrollState = rememberScrollState()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White, shape = RoundedCornerShape(24.dp))
                .padding(20.dp)
                .verticalScroll(scrollState),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                color = MedicalTeal.copy(alpha = 0.12f),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.size(56.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = Icons.Default.Person,
                        contentDescription = "MediTrust AI",
                        tint = MedicalTeal,
                        modifier = Modifier.size(30.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "Create an Account",
                fontSize = 24.sp,
                fontWeight = FontWeight.ExtraBold,
                color = DarkNavy,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = "Join MediTrust AI for explainable health predictions",
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
                color = SlateMedium,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(16.dp))

            if (errorMessage != null) {
                Surface(
                    color = Color(0xFFFEF2F2),
                    border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(Color(0xFFFCA5A5))),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)
                ) {
                    Text(
                        text = errorMessage ?: "",
                        color = Color(0xFFDC2626),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(10.dp),
                        textAlign = TextAlign.Center
                    )
                }
            }

            // Full Name Field
            OutlinedTextField(
                value = name,
                onValueChange = { name = it; errorMessage = null },
                label = { Text("Full Name *") },
                placeholder = { Text("Jane Doe") },
                leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                singleLine = true,
                colors = mediTrustTextFieldColors(),
                textStyle = TextStyle(color = SlateDark, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Email Address Field
            OutlinedTextField(
                value = email,
                onValueChange = { email = it; errorMessage = null },
                label = { Text("Email Address *") },
                placeholder = { Text("patient@example.com") },
                leadingIcon = { Icon(Icons.Default.Email, contentDescription = null) },
                singleLine = true,
                colors = mediTrustTextFieldColors(),
                textStyle = TextStyle(color = SlateDark, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Mobile Phone Field
            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it; errorMessage = null },
                label = { Text("Phone Number") },
                placeholder = { Text("+91 9876543210") },
                leadingIcon = { Icon(Icons.Default.Phone, contentDescription = null) },
                singleLine = true,
                colors = mediTrustTextFieldColors(),
                textStyle = TextStyle(color = SlateDark, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Demographics: Age & Blood Group
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = age,
                    onValueChange = { age = it },
                    label = { Text("Age") },
                    placeholder = { Text("30") },
                    singleLine = true,
                    colors = mediTrustTextFieldColors(),
                    textStyle = TextStyle(color = SlateDark, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.weight(1f)
                )

                OutlinedTextField(
                    value = bloodGroup,
                    onValueChange = { bloodGroup = it },
                    label = { Text("Blood") },
                    placeholder = { Text("O+") },
                    singleLine = true,
                    colors = mediTrustTextFieldColors(),
                    textStyle = TextStyle(color = SlateDark, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.weight(1f)
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Password Field
            OutlinedTextField(
                value = password,
                onValueChange = { password = it; errorMessage = null },
                label = { Text("Password *") },
                placeholder = { Text("8+ characters") },
                leadingIcon = { Icon(Icons.Default.Lock, contentDescription = null) },
                trailingIcon = {
                    IconButton(onClick = { passwordVisible = !passwordVisible }) {
                        Icon(
                            imageVector = if (passwordVisible) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                            contentDescription = null
                        )
                    }
                },
                visualTransformation = if (passwordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                singleLine = true,
                colors = mediTrustTextFieldColors(),
                textStyle = TextStyle(color = SlateDark, fontSize = 14.sp, fontWeight = FontWeight.Medium),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Password Checklist
            Surface(
                color = Color(0xFFF1F5F9),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text(
                        text = "Password requirements:",
                        fontWeight = FontWeight.Bold,
                        fontSize = 11.sp,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    RequirementRow("At least 8 characters", passwordChecks.hasMinLength)
                    RequirementRow("One uppercase letter", passwordChecks.hasUppercase)
                    RequirementRow("One lowercase letter", passwordChecks.hasLowercase)
                    RequirementRow("One number", passwordChecks.hasNumber)
                    RequirementRow("One special symbol (!@#$)", passwordChecks.hasSpecialChar)
                    RequirementRow("No name or email", passwordChecks.satisfiesExclusions)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Submit Button
            Button(
                onClick = {
                    errorMessage = null
                    if (!passwordChecks.isAllSatisfied) {
                        errorMessage = "Password does not meet all 6 criteria."
                        return@Button
                    }
                    isSubmitting = true
                    authViewModel.registerPatient(
                        name = name,
                        email = email,
                        password = password,
                        phone = phone,
                        age = age,
                        gender = gender,
                        bloodGroup = bloodGroup
                    ) { res ->
                        isSubmitting = false
                        if (res.isSuccess) {
                            healthViewModel.loadUserData()
                            navController.navigate(Screen.Dashboard.route) {
                                popUpTo(Screen.Register.route) { inclusive = true }
                                popUpTo(Screen.Login.route) { inclusive = true }
                            }
                        } else {
                            errorMessage = res.exceptionOrNull()?.message ?: "Registration failed."
                        }
                    }
                },
                enabled = !isSubmitting,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Text(
                    text = if (isSubmitting) "Creating Account..." else "Create Account",
                    fontSize = 15.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = "Already registered? ", fontSize = 13.sp, color = SlateMedium)
                Text(
                    text = "Sign In",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = MedicalTeal,
                    modifier = Modifier.clickable {
                        navController.navigate(Screen.Login.route) {
                            popUpTo(Screen.Register.route) { inclusive = true }
                        }
                    }
                )
            }
        }
    }
}

@Composable
fun RequirementRow(
    text: String,
    satisfied: Boolean
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.padding(vertical = 1.dp)
    ) {
        Text(
            text = if (satisfied) "✓" else "○",
            color = if (satisfied) Color(0xFF10B981) else SlateMedium,
            fontWeight = FontWeight.ExtraBold,
            fontSize = 12.sp
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = text,
            fontSize = 11.sp,
            color = if (satisfied) Color(0xFF10B981) else SlateMedium,
            fontWeight = if (satisfied) FontWeight.SemiBold else FontWeight.Normal
        )
    }
}
