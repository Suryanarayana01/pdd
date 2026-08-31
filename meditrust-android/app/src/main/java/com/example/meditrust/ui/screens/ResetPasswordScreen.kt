package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.example.meditrust.navigation.Screen
import com.example.meditrust.ui.theme.DarkNavy
import com.example.meditrust.ui.theme.MedicalTeal
import com.example.meditrust.ui.theme.SlateMedium
import com.example.meditrust.ui.theme.SlateDark
import com.example.meditrust.viewmodel.AuthViewModel
import com.example.meditrust.viewmodel.HealthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ResetPasswordScreen(
    navController: NavController,
    authViewModel: AuthViewModel,
    healthViewModel: HealthViewModel
) {
    var email by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var successMessage by remember { mutableStateOf<String?>(null) }
    var isSubmitting by remember { mutableStateOf(false) }
    val scrollState = rememberScrollState()

    LaunchedEffect(Unit) {
        android.util.Log.d("MediTrustAuth", "Reset Password screen opened")
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC)) // slate-50
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White, shape = RoundedCornerShape(24.dp))
                .padding(28.dp)
                .verticalScroll(scrollState),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "Reset Password",
                fontSize = 26.sp,
                fontWeight = FontWeight.ExtraBold,
                color = DarkNavy,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Enter your email address below and we will send you a secure link to reset your password.",
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = SlateMedium,
                textAlign = TextAlign.Center,
                lineHeight = 20.sp
            )

            Spacer(modifier = Modifier.height(24.dp))

            if (errorMessage != null) {
                Surface(
                    color = Color(0xFFFEF2F2),
                    border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(Color(0xFFFCA5A5))),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
                ) {
                    Text(
                        text = errorMessage ?: "",
                        color = Color(0xFFDC2626),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(12.dp),
                        textAlign = TextAlign.Center
                    )
                }
            }

            if (successMessage != null) {
                Surface(
                    color = Color(0xFFF0FDF4),
                    border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(Color(0xFF86EFAC))),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
                ) {
                    Text(
                        text = successMessage ?: "",
                        color = Color(0xFF15803D),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(12.dp),
                        textAlign = TextAlign.Center
                    )
                }
            }

            // Email Address Input Field
            OutlinedTextField(
                value = email,
                onValueChange = {
                    email = it
                    errorMessage = null
                    successMessage = null
                },
                label = { Text("Email Address") },
                placeholder = { Text("e.g. user@example.com") },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Default.Email,
                        contentDescription = "Email",
                        tint = SlateMedium
                    )
                },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = DarkNavy,
                    unfocusedTextColor = SlateDark,
                    cursorColor = MedicalTeal,
                    focusedLabelColor = MedicalTeal,
                    unfocusedLabelColor = SlateMedium,
                    focusedPlaceholderColor = SlateMedium,
                    unfocusedPlaceholderColor = SlateMedium,
                    focusedBorderColor = MedicalTeal,
                    unfocusedBorderColor = Color(0xFFCBD5E1)
                ),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                modifier = Modifier.fillMaxWidth(),
                enabled = !isSubmitting
            )

            Spacer(modifier = Modifier.height(24.dp))

            // Send Reset Link Button
            Button(
                onClick = {
                    errorMessage = null
                    successMessage = null
                    val emailTrimmed = email.trim()

                    if (emailTrimmed.isBlank()) {
                        errorMessage = "Please enter your email address."
                        return@Button
                    }
                    if (!android.util.Patterns.EMAIL_ADDRESS.matcher(emailTrimmed).matches()) {
                        errorMessage = "Please enter a valid email address."
                        return@Button
                    }

                    isSubmitting = true
                    android.util.Log.d("MediTrustAuth", "Password reset request started")
                    authViewModel.sendPasswordResetEmail(emailTrimmed) { result ->
                        isSubmitting = false
                        if (result.isSuccess) {
                            successMessage = "If an account exists for this email, a password reset link has been requested. Please check your inbox and spam folder."
                            healthViewModel.addNotification(
                                title = "Password Reset Requested",
                                message = "A password reset link was requested for $emailTrimmed.",
                                type = "Recommendation"
                            )
                        } else {
                            errorMessage = result.exceptionOrNull()?.message ?: "Failed to send reset link."
                        }
                    }
                },
                enabled = !isSubmitting,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MedicalTeal,
                    disabledContainerColor = MedicalTeal.copy(alpha = 0.5f)
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(24.dp),
                        color = Color.White,
                        strokeWidth = 2.dp
                    )
                } else {
                    Text(
                        text = "Send Reset Link",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Back to Login text link
            Text(
                text = "Back to Login",
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                color = MedicalTeal,
                modifier = Modifier.clickable {
                    if (!isSubmitting) {
                        navController.navigate(Screen.Login.route) {
                            popUpTo(Screen.Login.route) { inclusive = true }
                        }
                    }
                }
            )
        }
    }
}
