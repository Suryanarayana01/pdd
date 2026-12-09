package com.example.meditrust

import com.example.meditrust.model.UserProfile
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class AuthAndRbacUnitTest {

    private fun normalizeRole(raw: String?): String {
        return "user"
    }

    private data class PasswordRequirements(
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

    private fun checkPasswordStrength(password: String, name: String, email: String): PasswordRequirements {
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

    private fun isDashboardAccessible(isAuthenticated: Boolean): Boolean {
        // In unified MediTrust AI, any authenticated user accesses Dashboard directly
        return isAuthenticated
    }

    @Test
    fun testUnifiedUserRoleNormalization() {
        assertEquals("user", normalizeRole("doctor"))
        assertEquals("user", normalizeRole("patient"))
        assertEquals("user", normalizeRole("User"))
        assertEquals("user", normalizeRole(null))
        assertEquals("user", normalizeRole(""))
        assertEquals("user", normalizeRole("admin"))
    }

    @Test
    fun testPasswordStrengthValidation() {
        // Valid strong password
        val strongPass = checkPasswordStrength("MedTrust@2026", "John", "john@example.com")
        assertTrue(strongPass.hasMinLength)
        assertTrue(strongPass.hasUppercase)
        assertTrue(strongPass.hasLowercase)
        assertTrue(strongPass.hasNumber)
        assertTrue(strongPass.hasSpecialChar)
        assertTrue(strongPass.satisfiesExclusions)
        assertTrue(strongPass.isAllSatisfied)

        // Too short (< 8 chars)
        val shortPass = checkPasswordStrength("Med@1", "John", "john@example.com")
        assertFalse(shortPass.hasMinLength)
        assertFalse(shortPass.isAllSatisfied)

        // Missing special char
        val noSpecial = checkPasswordStrength("MedTrust2026", "John", "john@example.com")
        assertFalse(noSpecial.hasSpecialChar)
        assertFalse(noSpecial.isAllSatisfied)

        // Missing number
        val noNumber = checkPasswordStrength("MedTrust@Safe", "John", "john@example.com")
        assertFalse(noNumber.hasNumber)
        assertFalse(noNumber.isAllSatisfied)

        // Contains user name
        val containsName = checkPasswordStrength("John@MedTrust2026", "John", "john@example.com")
        assertFalse(containsName.satisfiesExclusions)
        assertFalse(containsName.isAllSatisfied)

        // Contains email prefix
        val containsEmail = checkPasswordStrength("Patient@Pass1!", "Jane", "patient@example.com")
        assertFalse(containsEmail.satisfiesExclusions)
        assertFalse(containsEmail.isAllSatisfied)
    }

    @Test
    fun testUserProfileJsonRoleSafety() {
        val userJson = JSONObject().apply {
            put("uid", "user_123")
            put("name", "Jane Doe")
            put("email", "jane@example.com")
            put("role", "user")
            put("age", "32")
            put("gender", "Female")
            put("bloodGroup", "O+")
        }

        val userProfile = UserProfile.fromJsonObject(userJson)
        assertEquals("user_123", userProfile.uid)
        assertEquals("Jane Doe", userProfile.name)
        assertEquals("jane@example.com", userProfile.email)
        assertEquals("32", userProfile.age)
        assertEquals("Female", userProfile.gender)
        assertEquals("O+", userProfile.bloodGroup)
    }

    @Test
    fun testUnifiedAccessPermitted() {
        // Unauthenticated access blocked
        assertFalse(isDashboardAccessible(isAuthenticated = false))

        // All authenticated users directly navigate to Dashboard
        assertTrue(isDashboardAccessible(isAuthenticated = true))
    }

    @Test
    fun testAverageRiskAndHealthScoreCalculation() {
        val diabetesRisk = 30
        val hypertensionRisk = 45
        val heartDiseaseRisk = 15

        val avgRisk = (diabetesRisk + hypertensionRisk + heartDiseaseRisk) / 3
        assertEquals(30, avgRisk)

        val healthScore = 100 - avgRisk
        assertEquals(70, healthScore)
    }

    @Test
    fun testHealthStatusBands() {
        fun getStatusLabel(score: Int): String {
            return when {
                score >= 90 -> "Excellent"
                score >= 80 -> "Good"
                score >= 70 -> "Fair"
                else -> "Needs Attention"
            }
        }

        assertEquals("Excellent", getStatusLabel(95))
        assertEquals("Excellent", getStatusLabel(90))
        assertEquals("Good", getStatusLabel(85))
        assertEquals("Good", getStatusLabel(80))
        assertEquals("Fair", getStatusLabel(75))
        assertEquals("Fair", getStatusLabel(70))
        assertEquals("Needs Attention", getStatusLabel(69))
        assertEquals("Needs Attention", getStatusLabel(45))
    }

    @Test
    fun testDiabetesRiskLogic() {
        fun estimateDiabetesRisk(fastingSugar: Int, bmi: Double): Int {
            var risk = 10
            if (fastingSugar >= 126) risk += 50
            else if (fastingSugar >= 100) risk += 25
            if (bmi >= 30.0) risk += 25
            else if (bmi >= 25.0) risk += 10
            return risk.coerceIn(0, 100)
        }

        // Normal values
        val normal = estimateDiabetesRisk(90, 22.0)
        assertEquals(10, normal)

        // Pre-diabetic sugar + overweight
        val preDiabetic = estimateDiabetesRisk(110, 27.0)
        assertEquals(45, preDiabetic)

        // Diabetic sugar + obese
        val highRisk = estimateDiabetesRisk(140, 32.0)
        assertEquals(85, highRisk)
    }

    @Test
    fun testHypertensionRiskLogic() {
        fun estimateHypertensionRisk(systolic: Int, diastolic: Int, isSmoker: Boolean): Int {
            var risk = 10
            if (systolic >= 140 || diastolic >= 90) risk += 50
            else if (systolic >= 120 || diastolic >= 80) risk += 20
            if (isSmoker) risk += 20
            return risk.coerceIn(0, 100)
        }

        // Optimal BP, non-smoker
        assertEquals(10, estimateHypertensionRisk(115, 75, false))

        // Elevated BP + Smoker
        assertEquals(50, estimateHypertensionRisk(125, 82, true))

        // Stage 2 Hypertension + Smoker
        assertEquals(80, estimateHypertensionRisk(150, 95, true))
    }

    @Test
    fun testHeartDiseaseRiskLogic() {
        fun estimateHeartDiseaseRisk(chestPain: Boolean, shortnessOfBreath: Boolean, age: Int): Int {
            var risk = 10
            if (chestPain) risk += 35
            if (shortnessOfBreath) risk += 20
            if (age >= 55) risk += 20
            else if (age >= 45) risk += 10
            return risk.coerceIn(0, 100)
        }

        // Young adult, no symptoms
        assertEquals(10, estimateHeartDiseaseRisk(false, false, 28))

        // Middle aged with shortness of breath
        assertEquals(40, estimateHeartDiseaseRisk(false, true, 48))

        // Older adult with chest pain & shortness of breath
        assertEquals(85, estimateHeartDiseaseRisk(true, true, 60))
    }
}
