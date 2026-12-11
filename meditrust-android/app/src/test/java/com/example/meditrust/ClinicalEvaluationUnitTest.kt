package com.example.meditrust

import com.example.meditrust.model.AssessmentData
import com.example.meditrust.utils.ClinicalEvaluation
import com.example.meditrust.utils.MockAIEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ClinicalEvaluationUnitTest {

    private fun baselineData(
        height: String = "175",
        weight: String = "70",
        bloodPressure: String = "118/76",
        bloodSugar: String = "92",
        glucoseType: String = "Fasting",
        heartRate: String = "70",
        symptoms: List<String> = emptyList(),
        spo2: String = "",
        serumCreatinine: String = "",
        egfr: String = "",
        uacr: String = ""
    ) = AssessmentData(
        age = "38",
        gender = "Male",
        height = height,
        weight = weight,
        bloodPressure = bloodPressure,
        bloodSugar = bloodSugar,
        heartRate = heartRate,
        smokingStatus = "Never",
        exerciseFrequency = "Weekly",
        symptoms = symptoms,
        glucoseType = glucoseType,
        spo2 = spo2,
        serumCreatinine = serumCreatinine,
        egfr = egfr,
        uacr = uacr
    )

    @Test
    fun bmiIsComputedToOneDecimalAndClassifiedByWho() {
        val bmi = ClinicalEvaluation.computeBmi("175", "70")
        assertEquals(22.9, bmi!!, 0.01)
        val whoNormal = ClinicalEvaluation.classifyBmiWho(bmi)
        assertTrue(whoNormal.category.contains("Normal Weight"))

        val whoObese = ClinicalEvaluation.classifyBmiWho(ClinicalEvaluation.computeBmi("170", "95"))
        assertTrue(whoObese.category.contains("Obesity Class I"))
    }

    @Test
    fun emergencyRedFlagPrioritizes112OverNormalVitals() {
        val critical = baselineData(symptoms = listOf("Chest Pain", "Shortness of Breath"))
        val eval = ClinicalEvaluation.evaluateEmergencyRedFlags(critical)
        assertTrue(eval.isEmergency)
        assertEquals("112", eval.emergencyNumber)
        assertTrue(eval.alerts.any { it.contains("Chest pain") })

        val lowSpo2 = baselineData(spo2 = "87")
        assertTrue(ClinicalEvaluation.evaluateEmergencyRedFlags(lowSpo2).isEmergency)

        val safe = baselineData()
        assertFalse(ClinicalEvaluation.evaluateEmergencyRedFlags(safe).isEmergency)
    }

    @Test
    fun invalidBloodPressureReturnsNullSafeValues() {
        val (sys, dia) = ClinicalEvaluation.parseBloodPressureSafe("invalid")
        assertNull(sys)
        assertNull(dia)
        val interp = ClinicalEvaluation.interpretBloodPressure(sys, dia)
        assertEquals("Invalid or Missing Reading", interp.category)
    }

    @Test
    fun glucoseDistinguishesFastingFromRandom() {
        val fasting = ClinicalEvaluation.interpretGlucose(112.0, "Fasting", null)
        val random = ClinicalEvaluation.interpretGlucose(112.0, "Random", null)
        assertTrue(fasting.category.contains("Prediabetes"))
        assertTrue(random.category.contains("Normal Random"))
    }

    @Test
    fun localEngineFlagsMissingKidneyAndRespiratoryLabsInsteadOfFabricating() {
        val missingLabs = baselineData()
        val ext = MockAIEngine.generateExtendedPredictions(missingLabs)
        val kidney = ext.second
        val respiratory = ext.third

        assertTrue(kidney.insufficientDataForReliableScreening)
        assertTrue(kidney.missingMeasurements.contains("Serum Creatinine (mg/dL)"))
        assertTrue(respiratory.insufficientDataForReliableScreening)
        assertEquals("Rule-Based Screening Score", kidney.predictionMethod)

        val withLabs = baselineData(serumCreatinine = "1.9", egfr = "45", uacr = "180", spo2 = "97")
        val extWithLabs = MockAIEngine.generateExtendedPredictions(withLabs)
        assertFalse(extWithLabs.second.insufficientDataForReliableScreening)
        assertEquals("Clinical Guideline Estimate", extWithLabs.second.predictionMethod)
    }

    @Test
    fun mentalWellnessScoresReflectStressAndCrisisTriggers14416() {
        val highStress = baselineData(
            symptoms = listOf("Excessive Worry or Panic", "Self-Harm or Crisis Thoughts")
        ).copy(
            moodState = "Low / Depressed",
            stressLevel = 9,
            sleepHours = "4.5",
            sleepQuality = "Poor / Insomnia",
            socialEngagement = "Withdrawn / Isolated",
            focusEnergy = "Low Motivation / Brain Fog"
        )
        val mw = ClinicalEvaluation.evaluateMentalWellness(highStress)
        assertTrue(mw.stressBurnout.score >= 60)
        assertTrue(mw.anxietyIndex.score >= 65)
        assertTrue(mw.moodBalance.score >= 80)
        assertTrue(mw.overallWellnessScore <= 40)

        val emergency = ClinicalEvaluation.evaluateEmergencyRedFlags(highStress)
        assertTrue(emergency.isEmergency)
        assertTrue(emergency.isMentalCrisis)
        assertEquals("14416", emergency.mentalHealthHelpline)
    }
}
