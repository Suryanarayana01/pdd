package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.data.SupabaseApi
import com.example.meditrust.data.SupabaseAuthResult
import com.example.meditrust.model.UserProfile
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.tasks.Task
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface GoogleAuthResult {
    data class ExistingUser(val role: String) : GoogleAuthResult
    data class NewUser(val uid: String, val name: String, val email: String, val defaultRole: String) : GoogleAuthResult
    data class Error(val message: String) : GoogleAuthResult
}

class AuthViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SharedPreferencesManager(application)

    private val _loggedInUser = MutableStateFlow<UserProfile?>(null)
    val loggedInUser: StateFlow<UserProfile?> = _loggedInUser.asStateFlow()

    init {
        val accessToken = db.getSupabaseAccessToken()
        val refreshToken = db.getSupabaseRefreshToken()
        val cachedProfile = db.getLoggedInUserProfile()
        if (!accessToken.isNullOrBlank() && cachedProfile != null && cachedProfile.uid.isNotBlank()) {
            _loggedInUser.value = cachedProfile
            if (!refreshToken.isNullOrBlank()) {
                refreshCloudSession()
            }
        } else {
            db.clearSession()
            _loggedInUser.value = null
        }
    }

    fun hasActiveSession(): Boolean {
        val accessToken = db.getSupabaseAccessToken()
        val uid = db.getSupabaseUid()
        return !accessToken.isNullOrBlank() && !uid.isNullOrBlank() && (_loggedInUser.value != null || db.getLoggedInUserProfile() != null)
    }

    fun normalizeRole(raw: String?): String = "patient"

    fun refreshCloudSession() {
        val refreshToken = db.getSupabaseRefreshToken() ?: return
        viewModelScope.launch {
            when (val res = SupabaseApi.refreshSession(refreshToken)) {
                is SupabaseAuthResult.Authenticated -> {
                    val session = res.session
                    db.saveSupabaseSession(session.accessToken, session.refreshToken, session.profile.uid, session.profile.email)
                    db.setLoggedInUserRole("patient")
                    db.saveLoggedInUserProfile(session.profile)
                    _loggedInUser.value = session.profile
                }
                else -> Unit
            }
        }
    }

    fun login(
        emailOrMobile: String,
        password: String,
        expectedRole: String? = null,
        onResult: (Result<String>) -> Unit
    ) {
        if (emailOrMobile.isBlank() || password.isBlank()) {
            onResult(Result.failure(Exception("Please fill in all fields.")))
            return
        }

        val email = emailOrMobile.trim().lowercase()
        if (!android.util.Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            onResult(Result.failure(Exception("Please enter a valid email address.")))
            return
        }

        viewModelScope.launch {
            when (val res = SupabaseApi.signIn(email, password)) {
                is SupabaseAuthResult.Authenticated -> {
                    val s = res.session
                    db.saveSupabaseSession(s.accessToken, s.refreshToken, s.profile.uid, s.profile.email)
                    db.setLoggedInUserRole("patient")
                    db.saveLoggedInUserProfile(s.profile)
                    _loggedInUser.value = s.profile
                    onResult(Result.success("patient"))
                }
                is SupabaseAuthResult.ConfirmationRequired -> {
                    onResult(Result.failure(Exception(res.message)))
                }
                is SupabaseAuthResult.Failure -> {
                    onResult(Result.failure(Exception(res.message)))
                }
            }
        }
    }

    fun registerPatient(
        name: String,
        email: String,
        password: String,
        phone: String,
        age: String,
        gender: String,
        bloodGroup: String,
        onResult: (Result<Boolean>) -> Unit
    ) {
        if (name.isBlank() || email.isBlank() || password.isBlank()) {
            onResult(Result.failure(Exception("Please fill in all required fields.")))
            return
        }

        val emailTrimmed = email.trim().lowercase()
        if (!android.util.Patterns.EMAIL_ADDRESS.matcher(emailTrimmed).matches()) {
            onResult(Result.failure(Exception("Please enter a valid email address.")))
            return
        }

        viewModelScope.launch {
            when (val res = SupabaseApi.signUp(name, emailTrimmed, password, phone, age, gender, bloodGroup)) {
                is SupabaseAuthResult.Authenticated -> {
                    val s = res.session
                    db.saveSupabaseSession(s.accessToken, s.refreshToken, s.profile.uid, s.profile.email)
                    db.setLoggedInUserRole("patient")
                    db.saveLoggedInUserProfile(s.profile)
                    _loggedInUser.value = s.profile
                    onResult(Result.success(true))
                }
                is SupabaseAuthResult.ConfirmationRequired -> {
                    onResult(Result.failure(Exception(res.message)))
                }
                is SupabaseAuthResult.Failure -> {
                    onResult(Result.failure(Exception(res.message)))
                }
            }
        }
    }

    fun handleGoogleSignInResult(
        task: Task<GoogleSignInAccount>?,
        intendedRole: String = "user",
        onResult: (GoogleAuthResult) -> Unit
    ) {
        if (task == null) {
            onResult(GoogleAuthResult.Error("Google Sign-In failed: Null intent result."))
            return
        }

        try {
            val account = task.getResult(ApiException::class.java)
            val idToken = account?.idToken
            if (idToken.isNullOrBlank()) {
                onResult(GoogleAuthResult.Error("Google Sign-In failed: No ID token returned from Google."))
                return
            }

            viewModelScope.launch {
                when (val res = SupabaseApi.signInWithGoogleIdToken(idToken)) {
                    is SupabaseAuthResult.Authenticated -> {
                        val s = res.session
                        db.saveSupabaseSession(s.accessToken, s.refreshToken, s.profile.uid, s.profile.email)
                        db.setLoggedInUserRole("patient")
                        db.saveLoggedInUserProfile(s.profile)
                        _loggedInUser.value = s.profile
                        onResult(GoogleAuthResult.ExistingUser("patient"))
                    }
                    is SupabaseAuthResult.ConfirmationRequired -> {
                        onResult(GoogleAuthResult.Error(res.message))
                    }
                    is SupabaseAuthResult.Failure -> {
                        onResult(GoogleAuthResult.Error(res.message))
                    }
                }
            }
        } catch (e: ApiException) {
            val friendlyMsg = when (e.statusCode) {
                CommonStatusCodes.SIGN_IN_REQUIRED -> "Google Sign-In required."
                CommonStatusCodes.NETWORK_ERROR -> "Google Sign-In network error. Please check your connection."
                CommonStatusCodes.INVALID_ACCOUNT -> "Invalid Google Account."
                CommonStatusCodes.DEVELOPER_ERROR -> "Google Sign-In is not configured for this build. Use Email & Password to sign in with Supabase."
                12501 -> "Google Sign-In cancelled."
                else -> "Google Sign-In failed (${e.statusCode}): ${e.localizedMessage}"
            }
            onResult(GoogleAuthResult.Error(friendlyMsg))
        } catch (e: Exception) {
            onResult(GoogleAuthResult.Error(e.localizedMessage ?: "Google Sign-In error."))
        }
    }

    fun completeGoogleRegistration(
        uid: String,
        name: String,
        email: String,
        role: String = "user",
        onSuccess: () -> Unit,
        onError: (String) -> Unit = {}
    ) {
        onSuccess()
    }

    fun updatePatientProfile(
        name: String,
        mobile: String,
        age: String,
        gender: String,
        bloodGroup: String,
        onComplete: (Boolean) -> Unit = {}
    ) {
        val existing = _loggedInUser.value ?: db.getLoggedInUserProfile()
        val uid = db.getSupabaseUid() ?: existing?.uid ?: ""
        val email = (existing?.email ?: db.getLoggedInUserEmail() ?: "").trim().lowercase()
        val accessToken = db.getSupabaseAccessToken() ?: ""
        if (uid.isBlank() || accessToken.isBlank()) {
            onComplete(false)
            return
        }

        val updated = UserProfile(
            uid = uid,
            name = name.trim(),
            email = email,
            mobile = mobile.trim(),
            role = "patient",
            age = age.trim(),
            gender = gender.trim().ifBlank { "Not specified" },
            bloodGroup = bloodGroup.trim().ifBlank { "O+" }
        )
        db.saveLoggedInUserProfile(updated)
        _loggedInUser.value = updated

        viewModelScope.launch {
            val synced = SupabaseApi.updateProfile(
                accessToken = accessToken,
                uid = uid,
                email = email,
                name = updated.name,
                mobile = updated.mobile,
                age = updated.age,
                gender = updated.gender,
                bloodGroup = updated.bloodGroup
            )
            onComplete(synced)
        }
    }

    fun logout() {
        val token = db.getSupabaseAccessToken()
        viewModelScope.launch {
            SupabaseApi.signOut(token)
        }
        db.clearSession()
        _loggedInUser.value = null
    }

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

    fun checkPasswordStrength(password: String, name: String, email: String): PasswordRequirements {
        val hasMinLength = password.length >= 8
        val hasUppercase = password.any { it.isUpperCase() }
        val hasLowercase = password.any { it.isLowerCase() }
        val hasNumber = password.any { it.isDigit() }
        val hasSpecialChar = password.any { "!@#$%^&*(),.?\":{}|<>".contains(it) }

        val nameTrimmed = name.trim()
        val emailTrimmed = email.trim()

        val containsName = if (nameTrimmed.length >= 3) password.contains(nameTrimmed, ignoreCase = true) else false
        val emailPrefix = if (emailTrimmed.contains("@")) emailTrimmed.substringBefore("@") else emailTrimmed
        val containsEmail = if (emailPrefix.length >= 3) password.contains(emailPrefix, ignoreCase = true) else false
        val satisfiesExclusions = !containsName && !containsEmail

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
        val emailTrimmed = email.trim().lowercase()
        if (emailTrimmed.isBlank() || !android.util.Patterns.EMAIL_ADDRESS.matcher(emailTrimmed).matches()) {
            callback(Result.failure(Exception("Please enter a valid email address.")))
            return
        }

        viewModelScope.launch {
            callback(SupabaseApi.sendPasswordReset(emailTrimmed))
        }
    }
}
