package com.example.meditrust.data

import com.example.meditrust.model.UserProfile
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

data class SupabaseSession(
    val accessToken: String,
    val refreshToken: String,
    val profile: UserProfile
)

sealed interface SupabaseAuthResult {
    data class Authenticated(val session: SupabaseSession) : SupabaseAuthResult
    data class ConfirmationRequired(val message: String) : SupabaseAuthResult
    data class Failure(val message: String) : SupabaseAuthResult
}

sealed interface SupabaseAssessmentsResult {
    data class Success(val rows: List<JSONObject>) : SupabaseAssessmentsResult
    data class MissingSchema(val message: String) : SupabaseAssessmentsResult
    data class Error(val message: String) : SupabaseAssessmentsResult
}

object SupabaseApi {
    const val SUPABASE_URL = "https://xicyrdjxibommahdvazw.supabase.co"
    const val SUPABASE_KEY = "sb_publishable_SC814rA1iL0Sgkh0lgb6LQ_PB0UAFZO"

    private data class HttpResponse(val code: Int, val body: String)

    private fun request(
        path: String,
        method: String,
        bearerToken: String? = null,
        jsonBody: String? = null,
        extraHeaders: Map<String, String> = emptyMap()
    ): HttpResponse {
        val url = URL("$SUPABASE_URL$path")
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = method
            setRequestProperty("apikey", SUPABASE_KEY)
            setRequestProperty("Authorization", "Bearer ${bearerToken ?: SUPABASE_KEY}")
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("Accept", "application/json")
            extraHeaders.forEach { (k, v) -> setRequestProperty(k, v) }
            connectTimeout = 10000
            readTimeout = 12000
            if (jsonBody != null && method in listOf("POST", "PUT", "PATCH")) {
                doOutput = true
            }
        }
        if (jsonBody != null && method in listOf("POST", "PUT", "PATCH")) {
            conn.outputStream.use { os -> os.write(jsonBody.toByteArray(Charsets.UTF_8)) }
        }
        val code = conn.responseCode
        val stream = if (code in 200..299) conn.inputStream else conn.errorStream
        val body = stream?.bufferedReader()?.use { it.readText() } ?: ""
        return HttpResponse(code, body)
    }

    private fun parseSupabaseError(body: String, fallback: String): String {
        return try {
            val json = JSONObject(body)
            json.optString("msg")
                .ifBlank { json.optString("error_description") }
                .ifBlank { json.optString("message") }
                .ifBlank { json.optString("error") }
                .ifBlank { fallback }
        } catch (_: Exception) {
            fallback
        }
    }

    private fun userJsonToProfile(userObj: JSONObject, fallbackEmail: String = ""): UserProfile {
        val uid = userObj.optString("id", "")
        val email = userObj.optString("email", fallbackEmail).trim().lowercase()
        val meta = userObj.optJSONObject("user_metadata") ?: JSONObject()
        val defaultName = if (email.contains("@")) email.substringBefore("@") else "Patient"
        val name = meta.optString("name").ifBlank { meta.optString("full_name", defaultName) }
        return UserProfile(
            uid = uid,
            name = name,
            email = email,
            mobile = meta.optString("mobile").ifBlank { meta.optString("phone", "") },
            role = "patient",
            age = meta.opt("age")?.toString()?.takeIf { it != "null" } ?: "",
            gender = meta.optString("gender", ""),
            bloodGroup = meta.optString("bloodGroup", "")
        )
    }

    suspend fun signUp(
        name: String,
        email: String,
        password: String,
        phone: String,
        age: String,
        gender: String,
        bloodGroup: String
    ): SupabaseAuthResult = withContext(Dispatchers.IO) {
        try {
            val cleanEmail = email.trim().lowercase()
            val meta = JSONObject().apply {
                put("name", name.trim())
                put("mobile", phone.trim())
                put("phone", phone.trim())
                put("age", age.trim())
                put("gender", gender)
                put("bloodGroup", bloodGroup)
                put("role", "patient")
            }
            val payload = JSONObject().apply {
                put("email", cleanEmail)
                put("password", password)
                put("data", meta)
            }
            val resp = request("/auth/v1/signup", "POST", jsonBody = payload.toString())
            if (resp.code !in 200..299) {
                return@withContext SupabaseAuthResult.Failure(
                    parseSupabaseError(resp.body, "Registration failed (HTTP ${resp.code}).")
                )
            }

            val json = JSONObject(resp.body)
            val accessToken = json.optString("access_token", "")
            val refreshToken = json.optString("refresh_token", "")
            val userObj = json.optJSONObject("user") ?: json

            if (accessToken.isBlank()) {
                return@withContext SupabaseAuthResult.ConfirmationRequired(
                    "Account created! Please confirm your email link (or disable 'Confirm email' in Supabase Auth -> Email settings) before signing in."
                )
            }

            val profile = userJsonToProfile(userObj, cleanEmail).copy(
                name = name.trim(),
                mobile = phone.trim(),
                age = age.trim(),
                gender = gender,
                bloodGroup = bloodGroup
            )
            upsertProfile(accessToken, profile.uid, profile.email, profile.name)
            SupabaseAuthResult.Authenticated(SupabaseSession(accessToken, refreshToken, profile))
        } catch (e: Exception) {
            SupabaseAuthResult.Failure(e.localizedMessage ?: "Network connection failed during registration.")
        }
    }

    suspend fun signIn(email: String, password: String): SupabaseAuthResult = withContext(Dispatchers.IO) {
        try {
            val cleanEmail = email.trim().lowercase()
            val payload = JSONObject().apply {
                put("email", cleanEmail)
                put("password", password)
            }
            val resp = request("/auth/v1/token?grant_type=password", "POST", jsonBody = payload.toString())
            if (resp.code !in 200..299) {
                val raw = parseSupabaseError(resp.body, "Invalid email or password.")
                val friendly = when {
                    raw.contains("Email not confirmed", ignoreCase = true) ->
                        "Email not confirmed yet. Check your inbox or turn off 'Confirm email' in Supabase Auth settings."
                    raw.contains("Invalid login credentials", ignoreCase = true) ->
                        "Invalid email or password. Please check your credentials."
                    else -> raw
                }
                return@withContext SupabaseAuthResult.Failure(friendly)
            }

            val json = JSONObject(resp.body)
            val accessToken = json.optString("access_token", "")
            val refreshToken = json.optString("refresh_token", "")
            val userObj = json.optJSONObject("user") ?: return@withContext SupabaseAuthResult.Failure("Missing user object in Supabase response.")
            val baseProfile = userJsonToProfile(userObj, cleanEmail)
            val merged = fetchAndMergeProfile(accessToken, baseProfile)
            SupabaseAuthResult.Authenticated(SupabaseSession(accessToken, refreshToken, merged))
        } catch (e: Exception) {
            SupabaseAuthResult.Failure(e.localizedMessage ?: "Network connection failed during sign in.")
        }
    }

    suspend fun signInWithGoogleIdToken(idToken: String): SupabaseAuthResult = withContext(Dispatchers.IO) {
        try {
            val payload = JSONObject().apply {
                put("provider", "google")
                put("id_token", idToken)
            }
            val resp = request("/auth/v1/token?grant_type=id_token", "POST", jsonBody = payload.toString())
            if (resp.code !in 200..299) {
                val msg = parseSupabaseError(resp.body, "Google Sign-In failed.")
                val friendly = if (msg.contains("provider is not enabled", ignoreCase = true)) {
                    "Google provider is not enabled in Supabase Auth yet. Enable Google under Supabase -> Authentication -> Providers, or sign in with Email & Password."
                } else msg
                return@withContext SupabaseAuthResult.Failure(friendly)
            }
            val json = JSONObject(resp.body)
            val accessToken = json.optString("access_token", "")
            val refreshToken = json.optString("refresh_token", "")
            val userObj = json.optJSONObject("user") ?: return@withContext SupabaseAuthResult.Failure("Invalid Google session response.")
            val baseProfile = userJsonToProfile(userObj)
            val merged = fetchAndMergeProfile(accessToken, baseProfile)
            upsertProfile(accessToken, merged.uid, merged.email, merged.name)
            SupabaseAuthResult.Authenticated(SupabaseSession(accessToken, refreshToken, merged))
        } catch (e: Exception) {
            SupabaseAuthResult.Failure(e.localizedMessage ?: "Google Sign-In network error.")
        }
    }

    suspend fun refreshSession(refreshToken: String): SupabaseAuthResult = withContext(Dispatchers.IO) {
        try {
            val payload = JSONObject().apply { put("refresh_token", refreshToken) }
            val resp = request("/auth/v1/token?grant_type=refresh_token", "POST", jsonBody = payload.toString())
            if (resp.code !in 200..299) {
                return@withContext SupabaseAuthResult.Failure(parseSupabaseError(resp.body, "Session expired."))
            }
            val json = JSONObject(resp.body)
            val accessToken = json.optString("access_token", "")
            val nextRefresh = json.optString("refresh_token", refreshToken)
            val userObj = json.optJSONObject("user") ?: return@withContext SupabaseAuthResult.Failure("Missing user.")
            val merged = fetchAndMergeProfile(accessToken, userJsonToProfile(userObj))
            SupabaseAuthResult.Authenticated(SupabaseSession(accessToken, nextRefresh, merged))
        } catch (e: Exception) {
            SupabaseAuthResult.Failure(e.localizedMessage ?: "Session refresh failed.")
        }
    }

    suspend fun fetchAndMergeProfile(accessToken: String, base: UserProfile): UserProfile = withContext(Dispatchers.IO) {
        try {
            val uidEnc = URLEncoder.encode(base.uid, "UTF-8")
            val resp = request("/rest/v1/profiles?id=eq.$uidEnc&select=id,name,email,role", "GET", bearerToken = accessToken)
            if (resp.code in 200..299) {
                val arr = JSONArray(resp.body)
                if (arr.length() > 0) {
                    val row = arr.getJSONObject(0)
                    val dbName = row.optString("name", "").trim()
                    return@withContext base.copy(
                        name = dbName.ifBlank { base.name },
                        email = row.optString("email", base.email).ifBlank { base.email },
                        role = "patient"
                    )
                } else {
                    upsertProfile(accessToken, base.uid, base.email, base.name)
                }
            }
        } catch (_: Exception) {
            // Keep metadata profile if table unreachable
        }
        base
    }

    fun upsertProfile(accessToken: String, uid: String, email: String, name: String): Boolean {
        if (accessToken.isBlank() || uid.isBlank()) return false
        return try {
            val row = JSONObject().apply {
                put("id", uid)
                put("name", name.trim().ifBlank { "Patient" })
                put("email", email.trim().lowercase())
                put("role", "patient")
            }
            val resp = request(
                "/rest/v1/profiles?on_conflict=id",
                "POST",
                bearerToken = accessToken,
                jsonBody = row.toString(),
                extraHeaders = mapOf("Prefer" to "resolution=merge-duplicates,return=minimal")
            )
            resp.code in 200..299
        } catch (_: Exception) {
            false
        }
    }

    suspend fun updateProfile(
        accessToken: String,
        uid: String,
        email: String,
        name: String,
        mobile: String,
        age: String,
        gender: String,
        bloodGroup: String
    ): Boolean = withContext(Dispatchers.IO) {
        try {
            val metaPayload = JSONObject().apply {
                put("data", JSONObject().apply {
                    put("name", name.trim())
                    put("mobile", mobile.trim())
                    put("phone", mobile.trim())
                    put("age", age.trim())
                    put("gender", gender)
                    put("bloodGroup", bloodGroup)
                })
            }
            val authResp = request("/auth/v1/user", "PUT", bearerToken = accessToken, jsonBody = metaPayload.toString())
            val dbOk = upsertProfile(accessToken, uid, email, name)
            authResp.code in 200..299 || dbOk
        } catch (_: Exception) {
            false
        }
    }

    suspend fun sendPasswordReset(email: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            val payload = JSONObject().apply { put("email", email.trim().lowercase()) }
            val resp = request("/auth/v1/recover", "POST", jsonBody = payload.toString())
            if (resp.code in 200..299) {
                Result.success(true)
            } else {
                Result.failure(Exception(parseSupabaseError(resp.body, "Failed to send reset link.")))
            }
        } catch (e: Exception) {
            Result.failure(Exception(e.localizedMessage ?: "Network error requesting password reset."))
        }
    }

    suspend fun signOut(accessToken: String?) = withContext(Dispatchers.IO) {
        if (accessToken.isNullOrBlank()) return@withContext
        try {
            request("/auth/v1/logout", "POST", bearerToken = accessToken)
        } catch (_: Exception) {
            // Local session cleared regardless
        }
    }

    suspend fun fetchAssessments(accessToken: String, uid: String): SupabaseAssessmentsResult = withContext(Dispatchers.IO) {
        try {
            val uidEnc = URLEncoder.encode(uid, "UTF-8")
            val resp = request(
                "/rest/v1/assessments?user_id=eq.$uidEnc&select=*&order=created_at.desc",
                "GET",
                bearerToken = accessToken
            )
            if (resp.code in 200..299) {
                val arr = JSONArray(resp.body)
                val list = mutableListOf<JSONObject>()
                for (i in 0 until arr.length()) {
                    list.add(arr.getJSONObject(i))
                }
                return@withContext SupabaseAssessmentsResult.Success(list)
            }
            if (resp.code == 404 || resp.body.contains("PGRST205") || resp.body.contains("42P01")) {
                return@withContext SupabaseAssessmentsResult.MissingSchema(parseSupabaseError(resp.body, "Supabase table missing."))
            }
            SupabaseAssessmentsResult.Error(parseSupabaseError(resp.body, "HTTP ${resp.code}"))
        } catch (e: Exception) {
            SupabaseAssessmentsResult.Error(e.localizedMessage ?: "Network error")
        }
    }

    suspend fun upsertAssessment(accessToken: String, rowJson: JSONObject): Boolean = withContext(Dispatchers.IO) {
        try {
            val resp = request(
                "/rest/v1/assessments?on_conflict=id",
                "POST",
                bearerToken = accessToken,
                jsonBody = rowJson.toString(),
                extraHeaders = mapOf("Prefer" to "resolution=merge-duplicates,return=minimal")
            )
            if (resp.code in 200..299) {
                return@withContext true
            }
            // Retry without clinical_details if the remote table has not yet run the optional migration
            if (resp.code == 400 && rowJson.has("clinical_details")) {
                val stripped = JSONObject(rowJson.toString()).apply { remove("clinical_details") }
                val retry = request(
                    "/rest/v1/assessments?on_conflict=id",
                    "POST",
                    bearerToken = accessToken,
                    jsonBody = stripped.toString(),
                    extraHeaders = mapOf("Prefer" to "resolution=merge-duplicates,return=minimal")
                )
                return@withContext retry.code in 200..299
            }
            false
        } catch (_: Exception) {
            false
        }
    }

    suspend fun markReportExported(accessToken: String, assessmentId: String, exportedIso: String): Boolean =
        withContext(Dispatchers.IO) {
            try {
                val idEnc = URLEncoder.encode(assessmentId, "UTF-8")
                val body = JSONObject().apply { put("report_exported_at", exportedIso) }.toString()
                val resp = request(
                    "/rest/v1/assessments?id=eq.$idEnc",
                    "PATCH",
                    bearerToken = accessToken,
                    jsonBody = body,
                    extraHeaders = mapOf("Prefer" to "return=minimal")
                )
                resp.code in 200..299
            } catch (_: Exception) {
                false
            }
        }
}
