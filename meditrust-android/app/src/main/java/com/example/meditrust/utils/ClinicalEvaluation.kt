package com.example.meditrust.utils

import com.example.meditrust.model.AssessmentData
import java.util.Locale
import kotlin.math.pow

data class EmergencyEvaluation(
    val isEmergency: Boolean = false,
    val emergencyNumber: String = "112",
    val mentalHealthHelpline: String? = null,
    val isMentalCrisis: Boolean = false,
    val alerts: List<String> = emptyList(),
    val message: String = ""
)

data class MentalWellnessDomain(
    val title: String,
    val score: Int,
    val level: String,
    val predictionMethod: String,
    val primaryInsight: String,
    val recommendation: String,
    val contributingFactors: List<com.example.meditrust.model.ContributingFactor>,
    val limitations: String
)

data class MentalWellnessEvaluation(
    val overallWellnessScore: Int,
    val stressBurnout: MentalWellnessDomain,
    val anxietyIndex: MentalWellnessDomain,
    val moodBalance: MentalWellnessDomain,
    val sleepSummary: String
)

data class BmiClassification(
    val bmi: Double?,
    val category: String,
    val source: String = "World Health Organization (WHO)",
    val note: String = "BMI = Weight (kg) / Height (m)^2. Screening metric only; does not diagnose body fatness or disease alone."
)

data class BloodPressureInterpretation(
    val category: String,
    val systolicStatus: String,
    val diastolicStatus: String,
    val guideline: String = "ACC/AHA 2017 High Blood Pressure Guideline",
    val reason: String,
    val repeatAdvice: String,
    val isCrisis: Boolean = false
)

data class GlucoseInterpretation(
    val category: String,
    val glucoseType: String,
    val referenceRange: String,
    val hba1cCategory: String,
    val note: String
)

data class HeartRateInterpretation(
    val category: String,
    val referenceRange: String = "60-100 bpm (AHA Adult Resting Reference)",
    val note: String
)

data class VitalInterpretations(
    val bmiClassification: BmiClassification,
    val bloodPressure: BloodPressureInterpretation,
    val glucose: GlucoseInterpretation,
    val heartRate: HeartRateInterpretation
)

object ClinicalEvaluation {

    fun parseOptionalDouble(raw: String?): Double? {
        if (raw.isNullOrBlank()) return null
        val num = raw.trim().toDoubleOrNull() ?: return null
        return if (num.isFinite()) num else null
    }

    fun parseBloodPressureSafe(bpRaw: String?): Pair<Int?, Int?> {
        if (bpRaw.isNullOrBlank() || !bpRaw.contains("/")) return Pair(null, null)
        val parts = bpRaw.trim().split("/")
        if (parts.size != 2) return Pair(null, null)
        val sys = parts[0].trim().toDoubleOrNull()?.toInt() ?: return Pair(null, null)
        val dia = parts[1].trim().toDoubleOrNull()?.toInt() ?: return Pair(null, null)
        if (sys < 50 || sys > 300 || dia < 30 || dia > 200) return Pair(null, null)
        return Pair(sys, dia)
    }

    fun computeBmi(heightRaw: String?, weightRaw: String?): Double? {
        val h = parseOptionalDouble(heightRaw) ?: return null
        val w = parseOptionalDouble(weightRaw) ?: return null
        if (h <= 0.0 || w <= 0.0) return null
        val raw = w / (h / 100.0).pow(2)
        return String.format(Locale.US, "%.1f", raw).toDouble()
    }

    fun classifyBmiWho(bmi: Double?): BmiClassification {
        if (bmi == null) {
            return BmiClassification(
                bmi = null,
                category = "Not Available",
                note = "Height or weight missing; BMI cannot be computed."
            )
        }
        val category = when {
            bmi < 18.5 -> "Underweight (< 18.5 kg/m2)"
            bmi < 25.0 -> "Normal Weight (18.5-24.9 kg/m2)"
            bmi < 30.0 -> "Overweight (25.0-29.9 kg/m2)"
            bmi < 35.0 -> "Obesity Class I (30.0-34.9 kg/m2)"
            bmi < 40.0 -> "Obesity Class II (35.0-39.9 kg/m2)"
            else -> "Obesity Class III (>= 40.0 kg/m2)"
        }
        return BmiClassification(bmi = bmi, category = category)
    }

    fun interpretBloodPressure(sys: Int?, dia: Int?): BloodPressureInterpretation {
        if (sys == null || dia == null) {
            return BloodPressureInterpretation(
                category = "Invalid or Missing Reading",
                systolicStatus = "Not Provided",
                diastolicStatus = "Not Provided",
                reason = "A valid SYS/DIA reading was not recorded.",
                repeatAdvice = "Enter a valid resting blood pressure reading (e.g., 120/80 mmHg).",
                isCrisis = false
            )
        }

        val systolicStatus = when {
            sys < 120 -> "Normal (< 120 mmHg)"
            sys <= 129 -> "Elevated (120-129 mmHg)"
            sys <= 139 -> "Stage 1 Range (130-139 mmHg)"
            sys < 180 -> "Stage 2 Range (140-179 mmHg)"
            else -> "Hypertensive Crisis Range (>= 180 mmHg)"
        }

        val diastolicStatus = when {
            dia < 80 -> "Normal (< 80 mmHg)"
            dia <= 89 -> "Stage 1 Range (80-89 mmHg)"
            dia < 120 -> "Stage 2 Range (90-119 mmHg)"
            else -> "Hypertensive Crisis Range (>= 120 mmHg)"
        }

        val isCrisis = sys >= 180 || dia >= 120
        val category: String
        val reason: String
        val repeatAdvice: String

        when {
            isCrisis -> {
                category = "Hypertensive Crisis Range"
                reason = "Systolic ($sys mmHg) and/or diastolic ($dia mmHg) reaches >= 180/120 mmHg."
                repeatAdvice = "Rest 5 minutes and repeat; if still >= 180/120 mmHg or with chest pain, breathlessness, or neurological signs, seek emergency care (112) immediately."
            }
            sys >= 140 || dia >= 90 -> {
                category = "Stage 2 Hypertension Range"
                reason = "Assigned by highest component: systolic $sys mmHg ($systolicStatus) and diastolic $dia mmHg ($diastolicStatus)."
                repeatAdvice = "Hypertension is not diagnosed from one reading—record repeat resting measurements across separate days and consult a clinician."
            }
            (sys in 130..139) || (dia in 80..89) -> {
                category = "Stage 1 Hypertension Range"
                reason = "Assigned because systolic $sys mmHg ($systolicStatus) or diastolic $dia mmHg ($diastolicStatus) falls in Stage 1 thresholds."
                repeatAdvice = "Confirm with standardized repeat measurements on 2+ separate visits."
            }
            sys in 120..129 && dia < 80 -> {
                category = "Elevated Blood Pressure"
                reason = "Systolic $sys mmHg is 120-129 while diastolic $dia mmHg remains < 80."
                repeatAdvice = "Repeat measurement in 3-6 months alongside sodium moderation and aerobic activity."
            }
            else -> {
                category = "Normal"
                reason = "Both systolic ($sys mmHg) and diastolic ($dia mmHg) are below 120/80 mmHg."
                repeatAdvice = "Maintain routine annual screening; a single reading is informational."
            }
        }

        return BloodPressureInterpretation(
            category = category,
            systolicStatus = systolicStatus,
            diastolicStatus = diastolicStatus,
            reason = reason,
            repeatAdvice = repeatAdvice,
            isCrisis = isCrisis
        )
    }

    fun interpretHba1c(hba1c: Double?): String {
        if (hba1c == null) return "Not Provided"
        return when {
            hba1c < 5.7 -> "Normal HbA1c (< 5.7%, ADA)"
            hba1c < 6.5 -> "Prediabetes HbA1c Range (5.7-6.4%, ADA)"
            else -> "Diabetes-Range HbA1c (>= 6.5%, ADA — requires clinical confirmation)"
        }
    }

    fun interpretGlucose(glucose: Double?, glucoseType: String, hba1c: Double?): GlucoseInterpretation {
        val gType = if (glucoseType.equals("Random", ignoreCase = true)) "Random" else "Fasting"
        val ref = if (gType == "Random") {
            "Normal < 140 mg/dL; >= 200 mg/dL classic hyperglycemic threshold (ADA)"
        } else {
            "Normal 70-99 mg/dL; Impaired/Prediabetes 100-125; >= 126 diabetes screening threshold (ADA)"
        }

        if (glucose == null) {
            return GlucoseInterpretation(
                category = "Not Available",
                glucoseType = gType,
                referenceRange = ref,
                hba1cCategory = interpretHba1c(hba1c),
                note = "Glucose measurement is missing."
            )
        }

        val category = if (gType == "Fasting") {
            when {
                glucose < 54 -> "Clinically Significant Hypoglycemia (< 54 mg/dL)"
                glucose < 70 -> "Low Fasting Glucose (< 70 mg/dL)"
                glucose <= 99 -> "Normal Fasting Glucose (70-99 mg/dL)"
                glucose <= 125 -> "Prediabetes / Impaired Fasting Glucose Range (100-125 mg/dL)"
                else -> "Hyperglycemic / Diabetes Screening Range (>= 126 mg/dL)"
            }
        } else {
            when {
                glucose < 54 -> "Clinically Significant Hypoglycemia (< 54 mg/dL)"
                glucose < 70 -> "Low Random Glucose (< 70 mg/dL)"
                glucose < 140 -> "Normal Random Glucose Range (< 140 mg/dL)"
                glucose < 200 -> "Indeterminate Post-Meal / Random Glucose (140-199 mg/dL)"
                else -> "Markedly Elevated Random Glucose (>= 200 mg/dL)"
            }
        }

        return GlucoseInterpretation(
            category = category,
            glucoseType = gType,
            referenceRange = ref,
            hba1cCategory = interpretHba1c(hba1c),
            note = "Diabetes cannot be diagnosed from a single glucose measurement; confirmatory repeat testing or HbA1c by a physician is required."
        )
    }

    fun interpretHeartRate(hr: Double?): HeartRateInterpretation {
        if (hr == null) {
            return HeartRateInterpretation(category = "Not Available", note = "Resting heart rate not provided.")
        }
        val category = when {
            hr < 40 -> "Marked Bradycardia (< 40 bpm)"
            hr < 60 -> "Low Resting Rate / Bradycardia Range (< 60 bpm)"
            hr <= 100 -> "Normal Adult Resting Range (60-100 bpm)"
            hr <= 130 -> "Elevated Resting Rate / Tachycardia Range (101-130 bpm)"
            else -> "Marked Tachycardia (> 130 bpm)"
        }
        return HeartRateInterpretation(
            category = category,
            note = "Heart rate alone cannot diagnose heart disease; interpret alongside blood pressure, rhythm, medications, and symptoms."
        )
    }

    fun evaluateEmergencyRedFlags(data: AssessmentData): EmergencyEvaluation {
        val alerts = mutableListOf<String>()
        val lowerSymptoms = data.symptoms.map { it.lowercase(Locale.US) }

        val emergencyKeywords = listOf(
            "chest pain" to "Chest pain — possible acute cardiac or pulmonary emergency",
            "shortness of breath" to "Shortness of breath / breathing difficulty — urgent respiratory or cardiac evaluation advised",
            "facial drooping" to "Sudden facial drooping — urgent stroke warning sign",
            "arm weakness" to "Sudden arm weakness — urgent stroke warning sign",
            "speech difficulty" to "Sudden speech difficulty — urgent stroke warning sign"
        )
        for ((kw, msg) in emergencyKeywords) {
            if (lowerSymptoms.any { it.contains(kw) }) {
                alerts.add(msg)
            }
        }

        if (lowerSymptoms.any { it.contains("dizziness") } && lowerSymptoms.any { it.contains("tingling") || it.contains("blurred vision") }) {
            alerts.add("Dizziness paired with neurological/visual symptoms — prompt medical evaluation advised")
        }

        val (sys, dia) = parseBloodPressureSafe(data.bloodPressure)
        if (sys != null && dia != null && (sys >= 180 || dia >= 120)) {
            alerts.add("Critically elevated BP ($sys/$dia mmHg) reaching hypertensive crisis threshold (>= 180/120 mmHg)")
        }

        val spo2 = parseOptionalDouble(data.spo2)
        if (spo2 != null && spo2 < 90.0) {
            alerts.add("Low oxygen saturation (SpO2 ${spo2.toInt()}% < 90%) — seek immediate emergency care")
        }

        val hr = parseOptionalDouble(data.heartRate)
        if (hr != null && (hr > 130 || hr < 40)) {
            alerts.add("Severe resting heart rate abnormality (${hr.toInt()} bpm)")
        }

        val sugar = parseOptionalDouble(data.bloodSugar)
        if (sugar != null && (sugar < 54 || sugar >= 350)) {
            alerts.add("Critical blood glucose level (${sugar.toInt()} mg/dL)")
        }

        val hasSelfHarm = lowerSymptoms.any { it.contains("self-harm") || it.contains("crisis thoughts") || it.contains("suicide") }
        val isSevereMentalDistress = data.moodState == "Low / Depressed" && data.stressLevel >= 9 &&
            lowerSymptoms.any { it.contains("excessive worry") || it.contains("panic") }
        val isMentalCrisis = hasSelfHarm || isSevereMentalDistress
        if (hasSelfHarm) {
            alerts.add("Crisis thoughts reported — confidential 24/7 support is available right now via Tele-MANAS (14416 / 1800-891-4416).")
        } else if (isSevereMentalDistress) {
            alerts.add("Severe acute emotional distress detected — speak with a Tele-MANAS counselor (14416) or healthcare professional today.")
        }

        val isEmergency = alerts.isNotEmpty()
        return EmergencyEvaluation(
            isEmergency = isEmergency,
            emergencyNumber = "112",
            mentalHealthHelpline = if (isMentalCrisis) "14416" else null,
            isMentalCrisis = isMentalCrisis,
            alerts = alerts,
            message = if (isEmergency) {
                if (isMentalCrisis) {
                    "URGENT SAFETY WARNING: Call Tele-MANAS at 14416 (free 24/7 mental health crisis support in India) or emergency services (112) right now. You are not alone."
                } else {
                    "URGENT SAFETY WARNING: Call emergency services (112 in India) or visit the nearest emergency department immediately. Do NOT wait for or rely on a low screening score."
                }
            } else {
                ""
            }
        )
    }

    fun evaluateMentalWellness(data: AssessmentData): MentalWellnessEvaluation {
        val symptoms = data.symptoms.toSet()
        val stressNum = data.stressLevel.coerceIn(1, 10)
        val sleepHrs = parseOptionalDouble(data.sleepHours)
        val mood = data.moodState.ifBlank { "Balanced / Neutral" }
        val sleepQual = data.sleepQuality.ifBlank { "Restful" }
        val social = data.socialEngagement.ifBlank { "Moderate" }
        val focus = data.focusEnergy.ifBlank { "Moderate" }
        val exercise = data.exerciseFrequency.ifBlank { "Weekly" }

        val exerciseProtective = when (exercise) {
            "Daily" -> -15
            "3–5 times per week", "3-5 times per week" -> -10
            "Weekly" -> -4
            else -> 10
        }

        fun clampScore(v: Double): Int = v.toInt().coerceIn(5, 95)
        fun getLevel(s: Int): String = if (s < 35) "Low" else if (s < 68) "Moderate" else "High"

        val moodStressMod = when (mood) {
            "Stressed / Overwhelmed" -> 20
            "Irritable / Exhausted" -> 18
            "Anxious / Restless" -> 14
            "Low / Depressed" -> 12
            "Calm & Positive" -> -10
            else -> 0
        }
        val burnoutSymMod = (if (symptoms.contains("Emotional Exhaustion / Burnout")) 16 else 0) +
            (if (symptoms.contains("Headache")) 6 else 0)
        val stressScore = clampScore(12.0 + (stressNum * 6) * 0.8 + moodStressMod + burnoutSymMod + exerciseProtective)

        val stressDomain = MentalWellnessDomain(
            title = "Stress & Burnout Index",
            score = stressScore,
            level = getLevel(stressScore),
            predictionMethod = "Behavioral & Lifestyle Screening (PSS-Informed)",
            primaryInsight = if (stressScore >= 68) {
                "Elevated stress load ($stressNum/10) with \"$mood\" mood suggests high daily burnout strain."
            } else if (stressScore >= 35) {
                "Moderate perceived stress signals detected; structured recovery breaks and sleep consistency can help."
            } else {
                "Stress and behavioral load indicators appear well regulated."
            },
            recommendation = if (stressScore >= 68) {
                "Schedule daily unstructured recovery intervals, reduce evening screen load, and consider talking with a counselor."
            } else {
                "Maintain regular physical movement, paced breathing exercises, and balanced work-rest boundaries."
            },
            contributingFactors = listOf(
                com.example.meditrust.model.ContributingFactor("Perceived Stress Scale", (stressNum - 4) * 4, if (stressNum >= 6) "#f43f5e" else "#10b981", "Self-reported stress level of $stressNum/10."),
                com.example.meditrust.model.ContributingFactor("Current Mood State", moodStressMod, if (moodStressMod > 0) "#f59e0b" else "#10b981", "Current reported mood: $mood."),
                com.example.meditrust.model.ContributingFactor("Physical Activity", exerciseProtective, if (exerciseProtective < 0) "#10b981" else "#f59e0b", "Exercise routine ($exercise) helps regulate stress cortisol.")
            ),
            limitations = "Screening index informed by Perceived Stress Scale concepts; does not replace licensed psychological evaluation."
        )

        val worryMod = (if (symptoms.contains("Excessive Worry or Panic")) 25 else 0) +
            (if (symptoms.contains("Palpitations")) 10 else 0) +
            (if (symptoms.contains("Difficulty Sleeping (Insomnia)") || sleepQual == "Poor / Insomnia") 12 else 0)
        val anxMoodMod = when (mood) {
            "Anxious / Restless" -> 22
            "Stressed / Overwhelmed" -> 12
            "Calm & Positive" -> -8
            else -> 0
        }
        val sleepDeficitMod = if (sleepHrs != null && sleepHrs < 6.0) 12 else if (sleepHrs != null && sleepHrs in 7.0..9.0) -5 else 0
        val anxietyScore = clampScore(15.0 + worryMod + anxMoodMod + sleepDeficitMod + (stressNum * 2.5))

        val anxietyDomain = MentalWellnessDomain(
            title = "Anxiety Screening Index",
            score = anxietyScore,
            level = getLevel(anxietyScore),
            predictionMethod = "Clinical Guideline Screening (GAD-2/7 Informed)",
            primaryInsight = if (anxietyScore >= 68) {
                "Elevated restlessness, sleep disruption, or worry signals warrant supportive mental health follow-up."
            } else if (anxietyScore >= 35) {
                "Mild-to-moderate autonomic restlessness or worry indicators observed."
            } else {
                "Anxiety and hyperarousal screening indicators are currently in a low range."
            },
            recommendation = if (anxietyScore >= 68) {
                "Practice grounding exercises, limit late caffeine, and consult a mental health professional for evaluation."
            } else {
                "Continue consistent sleep-wake timing and mindful relaxation habits."
            },
            contributingFactors = listOf(
                com.example.meditrust.model.ContributingFactor("Worry / Somatic Arousal", worryMod, if (worryMod > 0) "#f43f5e" else "#10b981", if (worryMod > 0) "Reported worry, restlessness, palpitations, or insomnia." else "No acute worry or panic indicators checked."),
                com.example.meditrust.model.ContributingFactor("Sleep Duration & Quality", sleepDeficitMod, if (sleepDeficitMod > 0) "#f59e0b" else "#10b981", "Sleep: ${sleepHrs?.let { "$it hrs" } ?: "Not entered"} ($sleepQual; CDC ref 7-9 hrs)."),
                com.example.meditrust.model.ContributingFactor("Mood Signal", anxMoodMod, if (anxMoodMod > 0) "#f59e0b" else "#10b981", "Current emotional baseline: $mood.")
            ),
            limitations = "Behavioral check-in informed by GAD-7 domains; formal anxiety disorders require clinician interview."
        )

        val moodDepMod = when (mood) {
            "Low / Depressed" -> 28
            "Irritable / Exhausted" -> 14
            "Calm & Positive" -> -10
            else -> 0
        }
        val socialMod = when (social) {
            "Withdrawn / Isolated" -> 20
            "Active & Connected" -> -10
            else -> 0
        }
        val focusMod = when (focus) {
            "Low Motivation / Brain Fog" -> 15
            "High Focus & Energy" -> -8
            else -> 0
        }
        val moodSymMod = (if (symptoms.contains("Persistent Sadness or Hopelessness")) 22 else 0) +
            (if (symptoms.contains("Loss of Interest (Anhedonia)")) 20 else 0) +
            (if (symptoms.contains("Social Withdrawal")) 12 else 0) +
            (if (symptoms.contains("Self-Harm or Crisis Thoughts")) 40 else 0)
        val moodScore = clampScore(15.0 + moodDepMod + socialMod + focusMod + moodSymMod + sleepDeficitMod)

        val moodDomain = MentalWellnessDomain(
            title = "Mood & Emotional Risk Index",
            score = moodScore,
            level = getLevel(moodScore),
            predictionMethod = "Clinical Guideline Screening (PHQ-2/9 Informed)",
            primaryInsight = if (symptoms.contains("Self-Harm or Crisis Thoughts")) {
                "Crisis thoughts selected—immediate confidential support via Tele-MANAS (14416) is strongly encouraged."
            } else if (moodScore >= 68) {
                "Persistent low mood, reduced motivation, or social withdrawal signals suggest talking with a counselor."
            } else if (moodScore >= 35) {
                "Mild emotional fatigue detected; prioritize social connection and restorative sleep."
            } else {
                "Mood, social engagement, and daily motivation reflect balanced emotional well-being."
            },
            recommendation = if (symptoms.contains("Self-Harm or Crisis Thoughts")) {
                "Call Tele-MANAS at 14416 or 1800-891-4416 (free 24/7 support in India) or 112 right now."
            } else if (moodScore >= 68) {
                "Reach out to a trusted person and schedule a primary care or psychologist consultation."
            } else {
                "Keep engaging with supportive circles, daylight exposure, and purposeful daily routines."
            },
            contributingFactors = listOf(
                com.example.meditrust.model.ContributingFactor("Mood & Anhedonia Signals", moodDepMod + moodSymMod, if (moodDepMod + moodSymMod > 0) "#f43f5e" else "#10b981", "Mood: \"$mood\""),
                com.example.meditrust.model.ContributingFactor("Social Engagement", socialMod, if (socialMod > 0) "#f59e0b" else "#10b981", "Social connection reported as \"$social\"."),
                com.example.meditrust.model.ContributingFactor("Cognitive Focus & Energy", focusMod, if (focusMod > 0) "#f59e0b" else "#10b981", "Focus reported as \"$focus\".")
            ),
            limitations = "Emotional wellness check-in is not a clinical depression diagnosis."
        )

        val overallWellness = (100 - kotlin.math.round((stressScore + anxietyScore + moodScore) / 3.0).toInt()).coerceIn(5, 95)
        val sleepNote = when {
            sleepHrs == null -> "Sleep duration not entered (CDC adult reference: 7-9 hours nightly)."
            sleepHrs < 6.0 -> "Reported ${sleepHrs}h sleep is below CDC 7-9h adult target, raising stress/anxiety vulnerability."
            sleepHrs > 9.5 -> "Reported ${sleepHrs}h extended sleep exceeds typical 7-9h adult baseline; monitor daytime fatigue."
            else -> "Reported ${sleepHrs}h ($sleepQual) aligns with CDC 7-9h restorative sleep guidance."
        }

        return MentalWellnessEvaluation(
            overallWellnessScore = overallWellness,
            stressBurnout = stressDomain,
            anxietyIndex = anxietyDomain,
            moodBalance = moodDomain,
            sleepSummary = sleepNote
        )
    }

    fun buildVitalInterpretations(data: AssessmentData): VitalInterpretations {
        val bmi = computeBmi(data.height, data.weight)
        val (sys, dia) = parseBloodPressureSafe(data.bloodPressure)
        val glucose = parseOptionalDouble(data.bloodSugar)
        val hba1c = parseOptionalDouble(data.hba1c)
        val hr = parseOptionalDouble(data.heartRate)
        return VitalInterpretations(
            bmiClassification = classifyBmiWho(bmi),
            bloodPressure = interpretBloodPressure(sys, dia),
            glucose = interpretGlucose(glucose, data.glucoseType, hba1c),
            heartRate = interpretHeartRate(hr)
        )
    }
}
