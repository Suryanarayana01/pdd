package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.model.UserProfile
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import com.google.firebase.auth.FirebaseAuth
import com.google.android.gms.tasks.Tasks
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runBlocking

class AuthViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SharedPreferencesManager(application)

    private val _loggedInUser = MutableStateFlow<UserProfile?>(null)
    val loggedInUser: StateFlow<UserProfile?> = _loggedInUser.asStateFlow()

    init {
        // Retrieve session on app launch using Firebase Authentication
        android.util.Log.d("MediTrust", "DASHBOARD_INITIALIZATION_STARTED")
        val currentUser = FirebaseAuth.getInstance().currentUser
        if (currentUser != null) {
            val email = currentUser.email ?: ""
            android.util.Log.d("MediTrust", "FIRESTORE_READ_STARTED")
            db.setLoggedInUserEmail(email)
            _loggedInUser.value = UserProfile(
                name = currentUser.displayName ?: email.substringBefore("@"),
                email = email,
                mobile = currentUser.phoneNumber ?: "",
                passwordHash = ""
            )
            android.util.Log.d("MediTrust", "FIRESTORE_READ_SUCCESS")
        } else {
            db.clearSession()
            _loggedInUser.value = null
        }
    }

    private fun resolveFirebaseEmail(emailOrMobile: String): String {
        val trimmed = emailOrMobile.trim()
        return if (android.util.Patterns.EMAIL_ADDRESS.matcher(trimmed).matches()) {
            trimmed
        } else {
            val normalized = normalizeMobile(trimmed)
            "$normalized@meditrust.com"
        }
    }

    // --- Authentication Actions ---

    fun login(emailOrMobile: String, passwordHash: String, onResult: (Result<Boolean>) -> Unit) {
        if (emailOrMobile.isBlank() || passwordHash.isBlank()) {
            onResult(Result.failure(Exception("Please fill in all fields.")))
            return
        }

        android.util.Log.d("MediTrust", "LOGIN_STARTED")
        val email = resolveFirebaseEmail(emailOrMobile)
        val auth = FirebaseAuth.getInstance()
        
        auth.signInWithEmailAndPassword(email, passwordHash)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    val currentUser = task.result?.user
                    if (currentUser != null) {
                        val resolvedEmail = currentUser.email ?: email
                        android.util.Log.d("MediTrust", "FIRESTORE_READ_STARTED")
                        db.setLoggedInUserEmail(resolvedEmail)
                        val user = UserProfile(
                            name = currentUser.displayName ?: resolvedEmail.substringBefore("@"),
                            email = resolvedEmail,
                            mobile = currentUser.phoneNumber ?: "",
                            passwordHash = ""
                        )
                        _loggedInUser.value = user
                        android.util.Log.d("MediTrust", "FIRESTORE_READ_SUCCESS")
                        android.util.Log.d("MediTrust", "FIREBASE_LOGIN_SUCCESS")
                        onResult(Result.success(true))
                    } else {
                        android.util.Log.e("MediTrust", "FIREBASE_LOGIN_FAILURE: user object was null")
                        onResult(Result.failure(Exception("Unable to retrieve user session.")))
                    }
                } else {
                    val exception = task.exception
                    val errorMessage = exception?.localizedMessage ?: "Invalid email/mobile or password."
                    android.util.Log.e("MediTrust", "FIREBASE_LOGIN_FAILURE: $errorMessage")
                    onResult(Result.failure(Exception(errorMessage)))
                }
            }
    }

    fun register(name: String, emailOrMobile: String, passwordHash: String, onResult: (Result<Boolean>) -> Unit) {
        val valTrim = emailOrMobile.trim()
        val isEmail = android.util.Patterns.EMAIL_ADDRESS.matcher(valTrim).matches()
        val isMobile = valTrim.matches(Regex("^(?:\\+91)?[6-9]\\d{9}$"))

        if (name.isBlank() || emailOrMobile.isBlank() || passwordHash.isBlank()) {
            onResult(Result.failure(Exception("Please fill in all fields.")))
            return
        }

        if (!isEmail && !isMobile) {
            onResult(Result.failure(Exception("Please enter a valid email address or mobile number.")))
            return
        }

        android.util.Log.d("MediTrust", "REGISTER_STARTED")
        val email = resolveFirebaseEmail(emailOrMobile)
        val auth = FirebaseAuth.getInstance()

        auth.createUserWithEmailAndPassword(email, passwordHash)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    val currentUser = task.result?.user
                    if (currentUser != null) {
                        val profileUpdates = com.google.firebase.auth.UserProfileChangeRequest.Builder()
                            .setDisplayName(name)
                            .build()
                        
                        currentUser.updateProfile(profileUpdates)
                            .addOnCompleteListener { updateTask ->
                                if (updateTask.isSuccessful) {
                                    android.util.Log.d("MediTrust", "USER_PROFILE_UPDATE_SUCCESS")
                                } else {
                                    android.util.Log.e("MediTrust", "USER_PROFILE_UPDATE_FAILURE: ${updateTask.exception?.localizedMessage}")
                                }
                                db.setLoggedInUserEmail(email)
                                val user = UserProfile(
                                    name = name,
                                    email = email,
                                    mobile = if (isMobile) valTrim else "",
                                    passwordHash = ""
                                )
                                _loggedInUser.value = user
                                android.util.Log.d("MediTrust", "FIREBASE_REGISTER_SUCCESS")
                                onResult(Result.success(true))
                            }
                    } else {
                        onResult(Result.failure(Exception("Unable to retrieve user session.")))
                    }
                } else {
                    val exception = task.exception
                    val errorMessage = exception?.localizedMessage ?: "Registration failed."
                    android.util.Log.e("MediTrust", "FIREBASE_REGISTER_FAILURE: $errorMessage")
                    onResult(Result.failure(Exception(errorMessage)))
                }
            }
    }

    fun logout() {
        FirebaseAuth.getInstance().signOut()
        db.clearSession()
        _loggedInUser.value = null
    }

    // --- Helpers ---

    private fun normalizeMobile(mobile: String): String {
        return mobile.replace("^\\+91".toRegex(), "")
            .replace("\\s+".toRegex(), "")
            .trim()
    }

    // --- Real-time Password Strength Evaluator ---

    data class PasswordRequirements(
        val hasMinLength: Boolean = false,
        val hasUppercase: Boolean = false,
        val hasLowercase: Boolean = false,
        val hasNumber: Boolean = false,
        val hasSpecialChar: Boolean = false,
        val satisfiesExclusions: Boolean = false
    ) {
        val isAllSatisfied: Boolean
            get() = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar && satisfiesExclusions
    }

    fun checkPasswordStrength(password: String, name: String, emailOrMobile: String): PasswordRequirements {
        val hasMinLength = password.length >= 8
        val hasUppercase = password.any { it.isUpperCase() }
        val hasLowercase = password.any { it.isLowerCase() }
        val hasNumber = password.any { it.isDigit() }
        val hasSpecialChar = password.any { "!@#$%^&*(),.?\":{}|<>".contains(it) }

        val nameTrimmed = name.trim()
        val idTrimmed = emailOrMobile.trim()

        val containsName = if (nameTrimmed.isNotBlank()) password.contains(nameTrimmed, ignoreCase = true) else false
        val containsId = if (idTrimmed.isNotBlank()) password.contains(idTrimmed, ignoreCase = true) else false
        val satisfiesExclusions = !containsName && !containsId

        return PasswordRequirements(
            hasMinLength = hasMinLength,
            hasUppercase = hasUppercase,
            hasLowercase = hasLowercase,
            hasNumber = hasNumber,
            hasSpecialChar = hasSpecialChar,
            satisfiesExclusions = satisfiesExclusions
        )
    }

    fun sendPasswordResetEmail(email: String, callback: (Result<Boolean>) -> Unit) {
        val emailTrimmed = email.trim()
        if (emailTrimmed.isBlank()) {
            callback(Result.failure(Exception("Please enter your email address.")))
            return
        }
        if (!android.util.Patterns.EMAIL_ADDRESS.matcher(emailTrimmed).matches()) {
            callback(Result.failure(Exception("Please enter a valid email address.")))
            return
        }

        try {
            com.google.firebase.auth.FirebaseAuth.getInstance()
                .sendPasswordResetEmail(emailTrimmed)
                .addOnCompleteListener { task ->
                    if (task.isSuccessful) {
                        callback(Result.success(true))
                    } else {
                        val errorMsg = task.exception?.localizedMessage ?: "Failed to send reset link."
                        callback(Result.failure(Exception(errorMsg)))
                    }
                }
        } catch (e: Exception) {
            callback(Result.failure(e))
        }
    }
}
