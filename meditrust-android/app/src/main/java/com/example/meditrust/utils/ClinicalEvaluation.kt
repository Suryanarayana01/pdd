package com.example.meditrust.utils

import com.example.meditrust.model.AssessmentData
import java.util.Locale
import kotlin.math.pow

data class EmergencyEvaluation(
    val isEmergency: Boolean = false,
    val emergencyNumber: String = "112",
    val alerts: List<String> = emptyList(),
    val message: String = ""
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

        val isEmergency = alerts.isNotEmpty()
        return EmergencyEvaluation(
            isEmergency = isEmergency,
            emergencyNumber = "112",
            alerts = alerts,
            message = if (isEmergency) {
                "URGENT SAFETY WARNING: Call emergency services (112 in India) or visit the nearest emergency department immediately. Do NOT wait for or rely on a low screening score."
            } else {
                ""
            }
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
