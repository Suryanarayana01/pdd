package com.example.meditrust.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.model.UserProfile
import com.google.android.gms.auth.api.signin.GoogleSignInAccount
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.tasks.Task
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseNetworkException
import com.google.firebase.auth.*
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreSettings
import com.google.firebase.firestore.PersistentCacheSettings
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

sealed interface GoogleAuthResult {
    data class ExistingUser(val role: String) : GoogleAuthResult
    data class NewUser(val uid: String, val name: String, val email: String, val defaultRole: String) : GoogleAuthResult
    data class Error(val message: String) : GoogleAuthResult
}

class AuthViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SharedPreferencesManager(application)
    private val firestore = FirebaseFirestore.getInstance()
    private val auth = FirebaseAuth.getInstance()

    private val _loggedInUser = MutableStateFlow<UserProfile?>(null)
    val loggedInUser: StateFlow<UserProfile?> = _loggedInUser.asStateFlow()

    init {
        try {
            val projectId = FirebaseApp.getInstance().options.projectId
            android.util.Log.d("MediTrustAuth", "FIREBASE_PROJECT_ID: $projectId")
        } catch (e: Exception) {
            android.util.Log.w("MediTrustAuth", "Could not fetch Firebase Project ID: ${e.message}")
        }

        try {
            val settings = FirebaseFirestoreSettings.Builder()
                .setLocalCacheSettings(PersistentCacheSettings.newBuilder().build())
                .build()
            firestore.firestoreSettings = settings
        } catch (e: Exception) {
            android.util.Log.d("MediTrustAuth", "Firestore settings configured: ${e.message}")
        }

        val currentUser = auth.currentUser
        if (currentUser != null) {
            val email = currentUser.email ?: ""
            val cachedRole = db.getLoggedInUserRole()
            val cachedProfile = db.getLoggedInUserProfile() ?: UserProfile(
                uid = currentUser.uid,
                name = currentUser.displayName ?: (if (email.contains("@")) email.substringBefore("@") else "User"),
                email = email,
                role = cachedRole
            )
            _loggedInUser.value = cachedProfile
            db.setLoggedInUserEmail(email)
            db.setLoggedInUserRole(cachedRole)
            loadFirestoreUserProfile(currentUser.uid, email, currentUser.displayName ?: "")
        } else {
            db.clearSession()
            _loggedInUser.value = null
        }
    }

    fun normalizeRole(raw: String?): String {
        return "patient"
    }

    // ==========================================
    // 1. PROFILE LOADING & CACHE RESOLUTION
    // ==========================================

    fun loadFirestoreUserProfile(
        uid: String,
        email: String,
        fallbackName: String,
        onComplete: ((UserProfile) -> Unit)? = null
    ) {
        if (uid.isBlank()) {
            val cachedProf = db.getLoggedInUserProfile()
            if (cachedProf != null) {
                _loggedInUser.value = cachedProf
                onComplete?.invoke(cachedProf)
            }
            return
        }

        firestore.collection("users").document(uid).get()
            .addOnSuccessListener { userDoc ->
                val displayName = (if (userDoc.exists()) userDoc.getString("displayName") ?: userDoc.getString("name") else null)
                    ?: fallbackName.ifBlank { if (email.contains("@")) email.substringBefore("@") else "User" }
                val phone = if (userDoc.exists()) (userDoc.getString("phone") ?: userDoc.getString("mobile") ?: "") else ""

                firestore.collection("patients").document(uid).get()
                    .addOnSuccessListener { patientSnapshot ->
                        val patientData = patientSnapshot.data
                        val profile = UserProfile(
                            uid = uid,
                            name = patientData?.get("name") as? String ?: displayName,
                            email = email,
                            mobile = patientData?.get("phone") as? String ?: phone,
                            role = "patient",
                            age = patientData?.get("age")?.toString() ?: "",
                            gender = patientData?.get("gender") as? String ?: "",
                            bloodGroup = patientData?.get("bloodGroup") as? String ?: ""
                        )
                        db.setLoggedInUserEmail(email)
                        db.setLoggedInUserRole("patient")
                        db.saveLoggedInUserProfile(profile)
                        _loggedInUser.value = profile
                        onComplete?.invoke(profile)
                    }
                    .addOnFailureListener {
                        val prof = UserProfile(
                            uid = uid,
                            name = displayName,
                            email = email,
                            mobile = phone,
                            role = "patient"
                        )
                        db.setLoggedInUserEmail(email)
                        db.setLoggedInUserRole("patient")
                        db.saveLoggedInUserProfile(prof)
                        _loggedInUser.value = prof
                        onComplete?.invoke(prof)
                    }
            }
            .addOnFailureListener {
                val cachedProf = db.getLoggedInUserProfile() ?: UserProfile(
                    uid = uid,
                    name = fallbackName.ifBlank { if (email.contains("@")) email.substringBefore("@") else "User" },
                    email = email,
                    mobile = "",
                    role = "patient"
                )
                _loggedInUser.value = cachedProf
                onComplete?.invoke(cachedProf)
            }
    }

    // ==========================================
    // 2. EMAIL / PASSWORD AUTHENTICATION
    // ==========================================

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

        auth.signInWithEmailAndPassword(email, password)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    val firebaseUser = task.result?.user
                    val uid = firebaseUser?.uid ?: ""
                    val displayName = firebaseUser?.displayName ?: ""

                    val cached = db.getLoggedInUserProfile()
                    val profile = if (cached != null && cached.uid == uid) {
                        cached
                    } else {
                        UserProfile(
                            uid = uid,
                            name = displayName.ifBlank { if (email.contains("@")) email.substringBefore("@") else "Patient" },
                            email = email,
                            role = "patient"
                        )
                    }
                    db.setLoggedInUserEmail(email)
                    db.setLoggedInUserRole("patient")
                    db.saveLoggedInUserProfile(profile)
                    _loggedInUser.value = profile

                    // Respond immediately with success so UI opens Dashboard instantly
                    onResult(Result.success("patient"))

                    // Hydrate any extended Firestore profile in background
                    loadFirestoreUserProfile(uid, email, displayName)
                } else {
                    val exception = task.exception
                    val errorMsg = when {
                        exception is FirebaseAuthInvalidUserException ->
                            "No account found with this email. Please check your email or register."
                        exception is FirebaseAuthInvalidCredentialsException ->
                            "Invalid password or credentials. Please try again."
                        exception is FirebaseNetworkException ->
                            "Network connection failed. Please check your internet connection."
                        else ->
                            exception?.localizedMessage ?: "Login failed. Please check your credentials."
                    }
                    onResult(Result.failure(Exception(errorMsg)))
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
            try {
                val authResult = auth.createUserWithEmailAndPassword(emailTrimmed, password).await()
                val uid = authResult.user?.uid ?: auth.currentUser?.uid ?: ""
                val now = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).format(Date())

                val userMap = hashMapOf<String, Any>(
                    "uid" to uid,
                    "name" to name.trim(),
                    "displayName" to name.trim(),
                    "email" to emailTrimmed,
                    "phone" to phone.trim(),
                    "role" to "user",
                    "createdAt" to now,
                    "updatedAt" to now
                )

                val patientMap = hashMapOf<String, Any>(
                    "patientId" to uid,
                    "uid" to uid,
                    "name" to name.trim(),
                    "email" to emailTrimmed,
                    "phone" to phone.trim(),
                    "age" to age.trim(),
                    "gender" to gender,
                    "bloodGroup" to bloodGroup,
                    "role" to "user",
                    "createdAt" to now,
                    "updatedAt" to now
                )

                // Write profile to Firestore in background without blocking UI registration
                try {
                    firestore.collection("users").document(uid).set(userMap)
                    firestore.collection("patients").document(uid).set(patientMap)
                } catch (e: Exception) {
                    android.util.Log.w("MediTrustAuth", "Background Firestore write notice: ${e.message}")
                }

                val profile = UserProfile(
                    uid = uid,
                    name = name.trim(),
                    email = emailTrimmed,
                    mobile = phone.trim(),
                    role = "patient",
                    age = age.trim(),
                    gender = gender,
                    bloodGroup = bloodGroup
                )
                db.setLoggedInUserEmail(emailTrimmed)
                db.setLoggedInUserRole("patient")
                db.saveLoggedInUserProfile(profile)
                _loggedInUser.value = profile
                onResult(Result.success(true))
            } catch (e: Exception) {
                val errorMsg = when {
                    e is FirebaseAuthUserCollisionException ->
                        "An account with this email address already exists. Please sign in."
                    e is FirebaseAuthWeakPasswordException ->
                        "Password is too weak. Please choose a stronger password."
                    e is FirebaseAuthInvalidCredentialsException ->
                        "Invalid email address format."
                    e is FirebaseNetworkException ->
                        "Network connection failed. Please check your internet connection."
                    else ->
                        e.localizedMessage ?: "Registration failed."
                }
                android.util.Log.e("MediTrustAuth", "REGISTER_ERROR: $errorMsg", e)
                onResult(Result.failure(Exception(errorMsg, e)))
            }
        }
    }

    // ==========================================
    // 3. REAL GOOGLE SIGN-IN HANDLER
    // ==========================================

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

            val credential = GoogleAuthProvider.getCredential(idToken, null)
            auth.signInWithCredential(credential)
                .addOnCompleteListener { authTask ->
                    if (authTask.isSuccessful) {
                        val firebaseUser = authTask.result?.user
                        val uid = firebaseUser?.uid ?: ""
                        val email = firebaseUser?.email ?: account.email ?: ""
                        val rawName = firebaseUser?.displayName ?: account.displayName ?: "Google User"

                        // Check Firestore for existing user document by UID
                        firestore.collection("users").document(uid).get()
                            .addOnSuccessListener { userDoc ->
                                if (userDoc.exists()) {
                                    db.setLoggedInUserEmail(email)
                                    db.setLoggedInUserRole("user")
                                    loadFirestoreUserProfile(uid, email, rawName) { prof ->
                                        onResult(GoogleAuthResult.ExistingUser(prof.role))
                                    }
                                } else {
                                    // Check if user already exists under the same email (e.g. registered with password)
                                    firestore.collection("users")
                                        .whereEqualTo("email", email.trim().lowercase())
                                        .get()
                                        .addOnSuccessListener { querySnapshot ->
                                            if (!querySnapshot.isEmpty) {
                                                val existingDoc = querySnapshot.documents[0]
                                                val now = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).format(Date())

                                                val userMap = hashMapOf<String, Any>(
                                                    "uid" to uid,
                                                    "name" to (existingDoc.getString("name") ?: rawName),
                                                    "displayName" to (existingDoc.getString("displayName") ?: rawName),
                                                    "email" to email.trim().lowercase(),
                                                    "phone" to (existingDoc.getString("phone") ?: ""),
                                                    "role" to "user",
                                                    "updatedAt" to now
                                                )
                                                firestore.collection("users").document(uid).set(userMap)

                                                db.setLoggedInUserEmail(email)
                                                db.setLoggedInUserRole("user")
                                                loadFirestoreUserProfile(uid, email, rawName) { prof ->
                                                    onResult(GoogleAuthResult.ExistingUser(prof.role))
                                                }
                                            } else {
                                                onResult(GoogleAuthResult.NewUser(uid, rawName, email, "user"))
                                            }
                                        }
                                        .addOnFailureListener {
                                            onResult(GoogleAuthResult.NewUser(uid, rawName, email, "user"))
                                        }
                                }
                            }
                            .addOnFailureListener {
                                onResult(GoogleAuthResult.NewUser(uid, rawName, email, "user"))
                            }
                    } else {
                        val e = authTask.exception
                        val msg = if (e is FirebaseNetworkException) {
                            "Network connection failed during Google Authentication."
                        } else {
                            e?.localizedMessage ?: "Google Authentication failed."
                        }
                        onResult(GoogleAuthResult.Error(msg))
                    }
                }
        } catch (e: ApiException) {
            val friendlyMsg = when (e.statusCode) {
                CommonStatusCodes.SIGN_IN_REQUIRED -> "Google Sign-In required."
                CommonStatusCodes.NETWORK_ERROR -> "Google Sign-In network error. Please check your connection."
                CommonStatusCodes.INVALID_ACCOUNT -> "Invalid Google Account."
                CommonStatusCodes.DEVELOPER_ERROR -> "Google Sign-In configuration issue. Please ensure SHA-1 fingerprint is added in Firebase Console."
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
        val now = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).format(Date())

        val userMap = hashMapOf<String, Any>(
            "uid" to uid,
            "name" to name.trim(),
            "displayName" to name.trim(),
            "email" to email.trim().lowercase(),
            "phone" to "",
            "role" to "user",
            "createdAt" to now,
            "updatedAt" to now
        )

        firestore.collection("users").document(uid).set(userMap)
            .addOnSuccessListener {
                val patientMap = hashMapOf<String, Any>(
                    "patientId" to uid,
                    "uid" to uid,
                    "name" to name.trim(),
                    "email" to email.trim().lowercase(),
                    "phone" to "",
                    "age" to "30",
                    "gender" to "Not specified",
                    "bloodGroup" to "O+",
                    "role" to "user",
                    "createdAt" to now,
                    "updatedAt" to now
                )
                firestore.collection("patients").document(uid).set(patientMap)
                    .addOnSuccessListener {
                        val profile = UserProfile(
                            uid = uid,
                            name = name.trim(),
                            email = email.trim().lowercase(),
                            mobile = "",
                            role = "user",
                            age = "30",
                            gender = "Not specified",
                            bloodGroup = "O+"
                        )
                        db.setLoggedInUserEmail(email.trim().lowercase())
                        db.setLoggedInUserRole("user")
                        db.saveLoggedInUserProfile(profile)
                        _loggedInUser.value = profile
                        onSuccess()
                    }
                    .addOnFailureListener { e -> onError(e.localizedMessage ?: "Failed saving profile record.") }
            }
            .addOnFailureListener { e -> onError(e.localizedMessage ?: "Failed creating user record.") }
    }

    // ==========================================
    // 4. LOGOUT & SESSION CLEANUP
    // ==========================================

    fun logout() {
        auth.signOut()
        db.clearSession()
        _loggedInUser.value = null
    }

    // ==========================================
    // 5. PASSWORD STRENGTH & RESET
    // ==========================================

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

        auth.sendPasswordResetEmail(emailTrimmed)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    callback(Result.success(true))
                } else {
                    val errorMsg = task.exception?.localizedMessage ?: "Failed to send reset link."
                    callback(Result.failure(Exception(errorMsg)))
                }
            }
    }
}
