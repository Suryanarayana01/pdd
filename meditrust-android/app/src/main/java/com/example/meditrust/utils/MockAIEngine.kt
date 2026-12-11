package com.example.meditrust.utils

import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.ContributingFactor
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.model.RiskPrediction
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

import org.json.JSONArray
import org.json.JSONObject
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runBlocking

object MockAIEngine {

    private fun hasText(raw: String?): Boolean = !raw.isNullOrBlank()

    private fun parseBP(bp: String): Pair<Int, Int> {
        val (sys, dia) = ClinicalEvaluation.parseBloodPressureSafe(bp)
        return Pair(sys ?: 120, dia ?: 80)
    }

    private fun getRiskLevel(percentage: Int): String {
        return when {
            percentage < 30 -> "Low"
            percentage < 70 -> "Medium"
            else -> "High"
        }
    }

    private fun isEmulator(): Boolean {
        val fp = android.os.Build.FINGERPRINT
        val model = android.os.Build.MODEL
        val hw = android.os.Build.HARDWARE
        return fp.startsWith("generic") ||
            fp.startsWith("unknown") ||
            model.contains("google_sdk") ||
            model.contains("Emulator") ||
            model.contains("Android SDK built for x86") ||
            hw.contains("goldfish") ||
            hw.contains("ranchu")
    }

    private fun computeSharedWeights(data: AssessmentData): Map<String, Int> {
        val age = data.age.toIntOrNull() ?: 30
        val bmi = ClinicalEvaluation.computeBmi(data.height, data.weight) ?: 22.0
        val (sysBP, diaBP) = parseBP(data.bloodPressure)
        val bloodSugar = data.bloodSugar.toIntOrNull() ?: 90
        val isRandom = data.glucoseType.equals("Random", ignoreCase = true)

        val ageWeight = if (age > 60) 20 else if (age > 50) 15 else if (age > 40) 10 else 5
        val bmiWeight = if (bmi >= 30.0) 20 else if (bmi >= 25.0) 10 else 0
        val sysBPWeight = when {
            sysBP >= 140 || diaBP >= 90 -> 25
            sysBP >= 130 || diaBP >= 80 -> 15
            sysBP >= 120 -> 5
            else -> 0
        }
        val sugarWeight = if (isRandom) {
            if (bloodSugar >= 200) 30 else if (bloodSugar >= 140) 15 else 0
        } else {
            if (bloodSugar >= 126) 30 else if (bloodSugar >= 100) 15 else 0
        }
        val smokingWeight = when (data.smokingStatus) {
            "Current" -> 20
            "Former" -> 10
            else -> -5
        }
        val exerciseWeight = when (data.exerciseFrequency) {
            "Never" -> 15
            "Rarely" -> 10
            "Weekly" -> -5
            "3–5 times per week", "3-5 times per week", "2–3 times/week" -> -15
            "Daily" -> -20
            else -> 0
        }
        return mapOf(
            "sysBP" to sysBP,
            "diaBP" to diaBP,
            "bloodSugar" to bloodSugar,
            "ageWeight" to ageWeight,
            "bmiWeight" to bmiWeight,
            "sysBPWeight" to sysBPWeight,
            "sugarWeight" to sugarWeight,
            "smokingWeight" to smokingWeight,
            "exerciseWeight" to exerciseWeight
        )
    }

    fun generateExtendedPredictions(data: AssessmentData): Triple<RiskPrediction, RiskPrediction, RiskPrediction> {
        val w = computeSharedWeights(data)
        val age = data.age.toIntOrNull() ?: 30
        val sysBP = w["sysBP"] ?: 120
        val diaBP = w["diaBP"] ?: 80
        val bloodSugar = w["bloodSugar"] ?: 90
        val ageWeight = w["ageWeight"] ?: 5
        val bmiWeight = w["bmiWeight"] ?: 0
        val sysBPWeight = w["sysBPWeight"] ?: 0
        val sugarWeight = w["sugarWeight"] ?: 0
        val smokingWeight = w["smokingWeight"] ?: -5
        val exerciseWeight = w["exerciseWeight"] ?: 0
        val prevHistLower = data.previousMedicalHistory.lowercase(Locale.US)
        val hasDiabetesHistory = prevHistLower.contains("diabet")

        val neuroSymptoms = data.symptoms.filter {
            it in setOf("Dizziness", "Tingling or Numbness", "Blurred Vision", "Headache")
        }
        val acuteStrokeSigns = data.symptoms.any {
            val l = it.lowercase(Locale.US)
            l.contains("facial drooping") || l.contains("arm weakness") || l.contains("speech difficulty")
        }
        val neuroWeight = (if (neuroSymptoms.isNotEmpty()) 15 else 0) + (if (acuteStrokeSigns) 25 else 0)
        val strokeHistoryWeight = (if (data.strokeTiaHistory) 25 else 0) + (if (data.atrialFibrillationHistory) 20 else 0)
        val diabetesHistWeight = if (hasDiabetesHistory) 10 else 0
        val strokeRisk = max(5, min(95, 5 + ageWeight + sysBPWeight + smokingWeight + (sugarWeight / 2) + exerciseWeight + neuroWeight + strokeHistoryWeight + diabetesHistWeight))
        val strokeMissing = mutableListOf<String>()
        if (!data.atrialFibrillationHistory && !hasText(data.previousMedicalHistory)) strokeMissing.add("Atrial Fibrillation & TIA Clinical Confirmation")
        if (ClinicalEvaluation.parseOptionalDouble(data.totalCholesterol) == null) strokeMissing.add("Lipid Panel")

        val strokeFactors = mutableListOf(
            ContributingFactor("Blood Pressure", sysBPWeight, "#6366f1", "Reading $sysBP/$diaBP mmHg affects cerebrovascular arterial stress."),
            ContributingFactor("Smoking Status", smokingWeight, "#f59e0b", "Smoking status (${data.smokingStatus}) influences arterial stiffness and clotting risk."),
            ContributingFactor("Neurological Symptoms", neuroWeight, "#0ea5e9", if (neuroSymptoms.isNotEmpty()) "Reported (${neuroSymptoms.joinToString(", ")})." else "No acute neuro-vascular symptoms reported."),
            ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Exercise habit (${data.exerciseFrequency}) supports cerebral perfusion.")
        )
        if (data.atrialFibrillationHistory) strokeFactors.add(ContributingFactor("Atrial Fibrillation History", 20, "#f43f5e", "AFib markedly raises cardioembolic stroke risk."))
        if (data.strokeTiaHistory) strokeFactors.add(ContributingFactor("Prior Stroke / TIA History", 25, "#f43f5e", "Prior TIA or stroke elevates recurrence risk."))

        val stroke = RiskPrediction(
            riskPercentage = strokeRisk,
            riskLevel = getRiskLevel(strokeRisk),
            confidenceScore = 0,
            predictionMethod = "Rule-Based Screening Score",
            isExperimental = true,
            missingMeasurements = strokeMissing,
            clinicalLimitations = "Rule-based cerebrovascular screening estimate—does not replace CHA2DS2-VASc, NIHSS, or neuroimaging.",
            primaryInsight = if (strokeRisk >= 50 || data.strokeTiaHistory || data.atrialFibrillationHistory) {
                "Elevated blood pressure and vascular/neurological indicators warrant prompt clinical monitoring."
            } else {
                "Cerebrovascular risk indicators appear lower at current baseline parameters."
            },
            contributingFactors = strokeFactors,
            recommendation = if (strokeRisk >= 50) {
                "Monitor BP closely, manage AFib or prior TIA with a physician, and call 112 immediately for facial droop, arm weakness, or slurred speech."
            } else {
                "Stay physically active, avoid tobacco, and maintain blood pressure below 120/80 mmHg."
            }
        )

        val creat = ClinicalEvaluation.parseOptionalDouble(data.serumCreatinine)
        val egfr = ClinicalEvaluation.parseOptionalDouble(data.egfr)
        val uacr = ClinicalEvaluation.parseOptionalDouble(data.uacr)
        val kidneyMissing = mutableListOf<String>()
        if (creat == null) kidneyMissing.add("Serum Creatinine (mg/dL)")
        if (egfr == null) kidneyMissing.add("eGFR (mL/min/1.73m2)")
        if (uacr == null) kidneyMissing.add("Urine ACR / UACR (mg/g)")

        val renalLabsPresent = creat != null || egfr != null || uacr != null
        val renalSymptoms = data.symptoms.filter {
            it in setOf("Frequent Urination", "Swelling in Legs or Ankles", "Fatigue", "Nausea")
        }
        val renalWeight = if (renalSymptoms.isNotEmpty()) 15 else 0
        var renalLabWeight = 0
        if (egfr != null && egfr < 60) renalLabWeight += 30 else if (egfr != null && egfr < 90) renalLabWeight += 12
        if (creat != null && creat > 1.3) renalLabWeight += 20
        if (uacr != null && uacr >= 300) renalLabWeight += 25 else if (uacr != null && uacr >= 30) renalLabWeight += 15
        if (hasDiabetesHistory) renalLabWeight += 10

        val kidneyRisk = max(5, min(95, 5 + (ageWeight * 4 / 5) + (bmiWeight / 2) + sysBPWeight + sugarWeight + renalWeight + renalLabWeight))
        val kidneyFactors = mutableListOf(
            ContributingFactor("Blood Sugar", sugarWeight, "#f43f5e", "Blood glucose ($bloodSugar mg/dL) adds microvascular filtration strain."),
            ContributingFactor("Blood Pressure", sysBPWeight, "#10b981", "BP ($sysBP/$diaBP mmHg) influences glomerular pressure."),
            ContributingFactor("Renal Symptoms", renalWeight, "#0ea5e9", if (renalSymptoms.isNotEmpty()) "Reported (${renalSymptoms.joinToString(", ")})." else "No acute urinary or edema flags selected.")
        )
        if (renalLabsPresent) {
            kidneyFactors.add(ContributingFactor("Kidney Lab Biomarkers", renalLabWeight, "#8b5cf6", "Incorporates entered Creatinine ($creat), eGFR ($egfr), or UACR ($uacr)."))
        }

        val kidney = RiskPrediction(
            riskPercentage = kidneyRisk,
            riskLevel = getRiskLevel(kidneyRisk),
            confidenceScore = 0,
            predictionMethod = if (renalLabsPresent) "Clinical Guideline Estimate" else "Rule-Based Screening Score",
            isExperimental = true,
            insufficientDataForReliableScreening = !renalLabsPresent,
            missingMeasurements = kidneyMissing,
            clinicalLimitations = if (!renalLabsPresent) {
                "Serum creatinine, eGFR, and UACR are missing. Kidney disease screening is unreliable without laboratory kidney tests."
            } else {
                "Guideline-informed KDIGO screen; chronic kidney disease requires abnormal findings >= 3 months."
            },
            primaryInsight = if (!renalLabsPresent) {
                "Partial indirect risk proxy only—add Serum Creatinine, eGFR, and UACR for meaningful KDIGO kidney screening."
            } else if (kidneyRisk >= 50) {
                "Combined kidney biomarkers, glycemic load, and arterial pressure suggest elevated renal stress."
            } else {
                "Entered kidney biomarkers and metabolic burden currently suggest lower screening risk."
            },
            contributingFactors = kidneyFactors,
            recommendation = if (!renalLabsPresent) {
                "Obtain laboratory Serum Creatinine (eGFR) and Urine Albumin-to-Creatinine Ratio (UACR) before drawing renal conclusions."
            } else if (kidneyRisk >= 50) {
                "Review eGFR and UACR with a clinician/nephrologist, control BP and glycemia, and avoid unsupervised NSAIDs."
            } else {
                "Maintain hydration, avoid unnecessary NSAID painkiller overuse, and repeat routine renal labs."
            }
        )

        val spo2 = ClinicalEvaluation.parseOptionalDouble(data.spo2)
        val respMissing = mutableListOf<String>()
        if (spo2 == null) respMissing.add("Oxygen Saturation SpO2 (%)")
        if (!hasText(data.respiratoryHistory)) respMissing.add("Respiratory / Exposure History (Asthma, COPD, Dust)")

        val respSymptoms = data.symptoms.filter {
            it in setOf("Shortness of Breath", "Persistent Cough", "Sore Throat", "Fever", "Chest Pain")
        }
        val respSymptomWeight = if (respSymptoms.isNotEmpty()) min(25, respSymptoms.size * 10) else 0
        var spo2Weight = 0
        if (spo2 != null && spo2 < 90) spo2Weight = 35 else if (spo2 != null && spo2 < 95) spo2Weight = 18
        val respHistoryWeight = if (hasText(data.respiratoryHistory)) 15 else 0
        val respRisk = max(5, min(95, 10 + (ageWeight / 2) + smokingWeight + exerciseWeight + respSymptomWeight + spo2Weight + respHistoryWeight))
        val respFactors = mutableListOf(
            ContributingFactor("Airway Symptoms", respSymptomWeight, "#0ea5e9", if (respSymptoms.isNotEmpty()) "Reported (${respSymptoms.joinToString(", ")})." else "No acute airway symptoms reported."),
            ContributingFactor("Smoking Exposure", smokingWeight, "#f59e0b", "Smoking (${data.smokingStatus}) affects bronchial inflammation."),
            ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Exercise (${data.exerciseFrequency}) reflects pulmonary conditioning.")
        )
        if (spo2 != null) respFactors.add(ContributingFactor("Oxygen Saturation (SpO2)", spo2Weight, "#ef4444", "Measured SpO2 is ${spo2.toInt()}% (normal 95-100%)."))
        if (hasText(data.respiratoryHistory)) respFactors.add(ContributingFactor("Respiratory History", respHistoryWeight, "#6366f1", "Prior exposure/condition: ${data.respiratoryHistory}."))

        val respiratory = RiskPrediction(
            riskPercentage = respRisk,
            riskLevel = getRiskLevel(respRisk),
            confidenceScore = 0,
            predictionMethod = if (spo2 != null || hasText(data.respiratoryHistory)) "Clinical Guideline Estimate" else "Rule-Based Screening Score",
            isExperimental = true,
            insufficientDataForReliableScreening = spo2 == null && !hasText(data.respiratoryHistory),
            missingMeasurements = respMissing,
            clinicalLimitations = "Cannot diagnose asthma, COPD, or infection from symptoms or SpO2 alone; spirometry/clinical exam is required.",
            primaryInsight = if (spo2 != null && spo2 < 90) {
                "SpO2 below 90% warrants urgent medical evaluation rather than relying on screening scores."
            } else if (respRisk >= 50) {
                "Respiratory symptoms, SpO2, or irritant/history exposure suggest elevated pulmonary risk."
            } else {
                "Airway symptom profile and conditioning indicators appear stable (age $age yrs baseline)."
            },
            contributingFactors = respFactors,
            recommendation = if (spo2 != null && spo2 < 90) {
                "Seek immediate medical care or call 112 (India) for hypoxia assessment."
            } else if (respRisk >= 50) {
                "Avoid smoke/dust irritants, monitor oxygen saturation, and consult a physician for pulmonary evaluation/spirometry."
            } else {
                "Continue aerobic conditioning and clean-air habits."
            }
        )

        return Triple(stroke, kidney, respiratory)
    }

    fun getAllConditionEntries(
        results: PredictionResults,
        assessment: AssessmentData? = null
    ): List<Pair<String, RiskPrediction>> {
        val defaultData = assessment ?: AssessmentData(
            age = "30", gender = "Other", height = "170", weight = "70",
            bloodPressure = "120/80", bloodSugar = "90", heartRate = "72",
            smokingStatus = "Never", exerciseFrequency = "Weekly", symptoms = emptyList()
        )
        val ext = if (results.stroke == null || results.kidneyDisease == null || results.respiratory == null) {
            generateExtendedPredictions(defaultData)
        } else null

        return listOf(
            "Diabetes Risk" to results.diabetes,
            "Hypertension Risk" to results.hypertension,
            "Heart Disease Risk" to results.heartDisease,
            "Stroke Risk" to (results.stroke ?: ext!!.first),
            "Kidney Disease Risk" to (results.kidneyDisease ?: ext!!.second),
            "Respiratory Illness Risk" to (results.respiratory ?: ext!!.third)
        )
    }

    fun generatePrediction(data: AssessmentData): PredictionResults {
        if (!isEmulator()) {
            return fallbackLocalPrediction(data)
        }
        try {
            val json = JSONObject().apply {
                put("age", data.age.toDoubleOrNull() ?: 30.0)
                put("gender", data.gender)
                put("height", data.height.toDoubleOrNull() ?: 170.0)
                put("weight", data.weight.toDoubleOrNull() ?: 70.0)
                put("bloodPressure", data.bloodPressure)
                put("bloodSugar", data.bloodSugar.toDoubleOrNull() ?: 90.0)
                put("glucoseType", data.glucoseType)
                put("heartRate", data.heartRate.toDoubleOrNull() ?: 70.0)
                put("smokingStatus", data.smokingStatus)
                put("exerciseFrequency", data.exerciseFrequency)
                ClinicalEvaluation.parseOptionalDouble(data.totalCholesterol)?.let { put("totalCholesterol", it) }
                ClinicalEvaluation.parseOptionalDouble(data.hdlCholesterol)?.let { put("hdlCholesterol", it) }
                ClinicalEvaluation.parseOptionalDouble(data.ldlCholesterol)?.let { put("ldlCholesterol", it) }
                ClinicalEvaluation.parseOptionalDouble(data.hba1c)?.let { put("hba1c", it) }
                ClinicalEvaluation.parseOptionalDouble(data.serumCreatinine)?.let { put("serumCreatinine", it) }
                ClinicalEvaluation.parseOptionalDouble(data.egfr)?.let { put("egfr", it) }
                ClinicalEvaluation.parseOptionalDouble(data.uacr)?.let { put("uacr", it) }
                ClinicalEvaluation.parseOptionalDouble(data.spo2)?.let { put("spo2", it) }
                if (hasText(data.familyHistory)) put("familyHistory", data.familyHistory)
                if (hasText(data.previousMedicalHistory)) put("previousMedicalHistory", data.previousMedicalHistory)
                if (hasText(data.medicationHistory)) put("medicationHistory", data.medicationHistory)
                put("strokeTiaHistory", data.strokeTiaHistory)
                put("atrialFibrillationHistory", data.atrialFibrillationHistory)
                if (hasText(data.respiratoryHistory)) put("respiratoryHistory", data.respiratoryHistory)
                
                val symptomsArray = JSONArray()
                data.symptoms.forEach { symptomsArray.put(it) }
                put("symptoms", symptomsArray)
            }

            android.util.Log.d("MediTrust", "FASTAPI_REQUEST_STARTED")
            val url = java.net.URL("http://10.0.2.2:8000/predict")
            val conn = url.openConnection() as java.net.HttpURLConnection
            conn.requestMethod = "POST"
            conn.setRequestProperty("Content-Type", "application/json; utf-8")
            conn.doOutput = true
            conn.connectTimeout = 1500
            conn.readTimeout = 1500

            conn.outputStream.use { os ->
                val input = json.toString().toByteArray(charset("utf-8"))
                os.write(input, 0, input.size)
            }

            if (conn.responseCode == 200) {
                val responseText = conn.inputStream.bufferedReader().use { it.readText() }
                val responseJson = JSONObject(responseText)
                
                fun parseRisk(key: String): RiskPrediction {
                    val obj = responseJson.getJSONObject(key)
                    val pct = obj.getInt("riskPercentage")
                    val level = obj.getString("riskLevel")
                    val conf = obj.getInt("confidenceScore")
                    val insight = obj.getString("primaryInsight")
                    val rec = obj.optString("recommendation", "")
                    
                    val factorsArr = obj.getJSONArray("contributingFactors")
                    val factors = mutableListOf<ContributingFactor>()
                    for (i in 0 until factorsArr.length()) {
                        val fObj = factorsArr.getJSONObject(i)
                        factors.add(ContributingFactor(
                            name = fObj.getString("name"),
                            weight = fObj.getInt("weight"),
                            color = fObj.getString("color"),
                            description = fObj.getString("description")
                        ))
                    }
                    return RiskPrediction(
                        riskPercentage = pct,
                        riskLevel = level,
                        confidenceScore = conf,
                        predictionMethod = obj.optString("predictionMethod", "Experimental ML Model (Calibrated Random Forest + TreeSHAP)"),
                        isExperimental = obj.optBoolean("isExperimental", true),
                        insufficientDataForReliableScreening = obj.optBoolean("insufficientDataForReliableScreening", false),
                        clinicalLimitations = obj.optString("clinicalLimitations", ""),
                        primaryInsight = insight,
                        contributingFactors = factors,
                        recommendation = rec
                    )
                }

                val ext = generateExtendedPredictions(data)
                android.util.Log.d("MediTrust", "FASTAPI_SUCCESS")
                return PredictionResults(
                    diabetes = parseRisk("diabetes"),
                    hypertension = parseRisk("hypertension"),
                    heartDisease = parseRisk("heartDisease"),
                    stroke = ext.first,
                    kidneyDisease = ext.second,
                    respiratory = ext.third,
                    dateGenerated = responseJson.getString("dateGenerated")
                )
            } else {
                android.util.Log.e("MediTrust", "FASTAPI_FAILURE: HTTP response code ${conn.responseCode}")
            }
        } catch (e: Exception) {
            android.util.Log.e("MediTrust", "FASTAPI_FAILURE: ${e.localizedMessage}", e)
        }
        
        return fallbackLocalPrediction(data)
    }

    private fun fallbackLocalPrediction(data: AssessmentData): PredictionResults {
        val w = computeSharedWeights(data)
        val bmi = ClinicalEvaluation.computeBmi(data.height, data.weight) ?: 22.0
        val sysBP = w["sysBP"] ?: 120
        val diaBP = w["diaBP"] ?: 80
        val bloodSugar = w["bloodSugar"] ?: 90
        val ageWeight = w["ageWeight"] ?: 5
        val bmiWeight = w["bmiWeight"] ?: 0
        val sysBPWeight = w["sysBPWeight"] ?: 0
        val sugarWeight = w["sugarWeight"] ?: 0
        val smokingWeight = w["smokingWeight"] ?: -5
        val exerciseWeight = w["exerciseWeight"] ?: 0

        val hba1c = ClinicalEvaluation.parseOptionalDouble(data.hba1c)
        val totalChol = ClinicalEvaluation.parseOptionalDouble(data.totalCholesterol)
        val hdlChol = ClinicalEvaluation.parseOptionalDouble(data.hdlCholesterol)
        val ldlChol = ClinicalEvaluation.parseOptionalDouble(data.ldlCholesterol)
        val famLower = data.familyHistory.lowercase(Locale.US)
        val prevLower = data.previousMedicalHistory.lowercase(Locale.US)

        val hba1cWeight = if (hba1c != null && hba1c >= 6.5) 25 else if (hba1c != null && hba1c >= 5.7) 15 else 0
        val famDiabWeight = if (famLower.contains("diabet")) 8 else 0
        val famHtnWeight = if (famLower.contains("hypert") || famLower.contains("bp") || famLower.contains("pressure")) 8 else 0
        val famCardioWeight = if (famLower.contains("heart") || famLower.contains("card") || famLower.contains("stroke")) 10 else 0
        val lipidWeight = (if (totalChol != null && totalChol >= 240) 12 else if (totalChol != null && totalChol >= 200) 6 else 0) +
            (if (ldlChol != null && ldlChol >= 160) 10 else if (ldlChol != null && ldlChol >= 130) 5 else 0) +
            (if (hdlChol != null && hdlChol < 40) 8 else if (hdlChol != null && hdlChol >= 60) -6 else 0)
        val priorDiabHeartWeight = if (prevLower.contains("diabet")) 12 else 0

        val metabolicSymptoms = data.symptoms.filter {
            it in setOf(
                "Frequent Urination",
                "Excessive Thirst",
                "Blurred Vision",
                "Unexplained Weight Loss",
                "Slow-Healing Wounds",
                "Tingling or Numbness"
            )
        }
        val vascularSymptoms = data.symptoms.filter {
            it in setOf("Headache", "Blurred Vision", "Dizziness", "Chest Pain", "Palpitations")
        }
        val cardiacSymptoms = data.symptoms.filter {
            it in setOf(
                "Shortness of Breath",
                "Chest Pain",
                "Dizziness",
                "Palpitations",
                "Sweating or Cold Sweats",
                "Swelling in Legs or Ankles"
            )
        }

        val diabetesSymptomWeight = if (metabolicSymptoms.isNotEmpty()) 10 else 0
        val htnSymptomWeight = if (vascularSymptoms.isNotEmpty()) 10 else 0
        val heartSymptomWeight = when {
            cardiacSymptoms.isNotEmpty() -> 15
            data.symptoms.isNotEmpty() -> 5
            else -> 0
        }

        val diabetesMissing = mutableListOf<String>()
        if (hba1c == null) diabetesMissing.add("HbA1c (%)")
        if (!hasText(data.familyHistory)) diabetesMissing.add("Family History")

        var diabetesRisk = 10 + ageWeight + bmiWeight + sugarWeight + exerciseWeight + diabetesSymptomWeight + hba1cWeight + famDiabWeight
        diabetesRisk = max(5, min(95, diabetesRisk))

        val diabetesFactors = mutableListOf(
            ContributingFactor("Blood Sugar", sugarWeight, "#f43f5e", "${data.glucoseType} blood sugar of $bloodSugar mg/dL influences metabolic screening."),
            ContributingFactor("BMI", bmiWeight, "#f59e0b", String.format(Locale.US, "Your calculated BMI is %.1f kg/m2.", bmi)),
            ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Your exercise frequency (${data.exerciseFrequency}) serves as a modifying factor.")
        )
        if (hba1c != null) diabetesFactors.add(ContributingFactor("HbA1c", hba1cWeight, "#8b5cf6", "Reported HbA1c of $hba1c% reflects 3-month glycemic control (ADA < 5.7%)."))
        if (famDiabWeight > 0) diabetesFactors.add(ContributingFactor("Family History", famDiabWeight, "#0ea5e9", "Family history noted (${data.familyHistory})."))
        if (diabetesSymptomWeight > 0) {
            diabetesFactors.add(ContributingFactor("Metabolic Symptoms", diabetesSymptomWeight, "#0ea5e9", "Reported symptoms (${metabolicSymptoms.joinToString(", ")}) correlate with glycemic variation."))
        }

        val diabetesPrediction = RiskPrediction(
            riskPercentage = diabetesRisk,
            riskLevel = getRiskLevel(diabetesRisk),
            confidenceScore = 0,
            predictionMethod = "Rule-Based Screening Score",
            isExperimental = true,
            missingMeasurements = diabetesMissing,
            clinicalLimitations = "On-device rule-based metabolic screening score; cannot diagnose diabetes without confirmatory laboratory HbA1c or repeat fasting plasma glucose.",
            primaryInsight = when {
                diabetesRisk >= 70 -> "Elevated glycemic and metabolic indicators warrant prompt confirmatory testing with a physician."
                diabetesRisk >= 30 -> "Moderate metabolic indicators detected; lifestyle optimization and repeat lab testing advised."
                else -> "Current glucose and metabolic screening indicators are in a lower range."
            },
            contributingFactors = diabetesFactors,
            recommendation = if (diabetesRisk >= 50) "Adopt a low-glycemic diet, increase aerobic exercise toward 150 min/week, and confirm fasting glucose & HbA1c clinically." else "Maintain balanced meals and regular physical activity to sustain metabolic health."
        )

        val htnMissing = mutableListOf<String>()
        if (!hasText(data.familyHistory)) htnMissing.add("Family History")
        htnMissing.add("Repeat Multi-Day BP Log")

        var htnRisk = 15 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + exerciseWeight + htnSymptomWeight + famHtnWeight
        htnRisk = max(5, min(95, htnRisk))

        val htnFactors = mutableListOf(
            ContributingFactor("Blood Pressure", sysBPWeight, "#f43f5e", "BP $sysBP/$diaBP mmHg compared against ACC/AHA thresholds."),
            ContributingFactor("Age", ageWeight, "#94a3b8", "Arterial stiffness typically shifts with age."),
            ContributingFactor("Smoking", smokingWeight, "#f59e0b", "Smoking status (${data.smokingStatus}) affects vascular resistance.")
        )
        if (famHtnWeight > 0) htnFactors.add(ContributingFactor("Family History", famHtnWeight, "#0ea5e9", "Family hypertension history noted."))
        if (htnSymptomWeight > 0) {
            htnFactors.add(ContributingFactor("Vascular Symptoms", htnSymptomWeight, "#0ea5e9", "Reported symptoms (${vascularSymptoms.joinToString(", ")}) noted alongside BP."))
        }

        val htnPrediction = RiskPrediction(
            riskPercentage = htnRisk,
            riskLevel = getRiskLevel(htnRisk),
            confidenceScore = 0,
            predictionMethod = "Rule-Based Screening Score",
            isExperimental = true,
            missingMeasurements = htnMissing,
            clinicalLimitations = "Hypertension cannot be diagnosed from one reading; repeat resting measurements across separate days are required.",
            primaryInsight = when {
                htnRisk >= 70 -> "Elevated BP reading ($sysBP/$diaBP mmHg) and vascular risk factors increase hypertension screening risk."
                htnRisk >= 30 -> "Moderate blood pressure or lifestyle risk factors detected; repeat resting monitoring recommended."
                else -> "Current blood pressure reading is within normal ACC/AHA screening limits."
            },
            contributingFactors = htnFactors,
            recommendation = if (htnRisk >= 50) "Reduce sodium intake, log repeat resting BP readings over 1-2 weeks, and review with a clinician." else "Maintain low-sodium habits and routine BP checks."
        )

        val heartMissing = mutableListOf<String>()
        if (totalChol == null) heartMissing.add("Total Cholesterol (mg/dL)")
        if (hdlChol == null) heartMissing.add("HDL Cholesterol (mg/dL)")
        if (ldlChol == null) heartMissing.add("LDL Cholesterol (mg/dL)")

        var heartRisk = 5 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + (sugarWeight / 2) + exerciseWeight + heartSymptomWeight + lipidWeight + famCardioWeight + priorDiabHeartWeight
        heartRisk = max(5, min(95, heartRisk))

        val heartFactors = mutableListOf(
            ContributingFactor("Blood Pressure", sysBPWeight, "#f43f5e", "BP ($sysBP/$diaBP mmHg) influences cardiac workload."),
            ContributingFactor("Reported Symptoms", heartSymptomWeight, "#0ea5e9", if (data.symptoms.isNotEmpty()) "Reported symptoms (${data.symptoms.joinToString(", ")}) factor into screening." else "No acute cardiac symptoms reported."),
            ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Regular exercise protects cardiovascular endurance."),
            ContributingFactor("Smoking", smokingWeight, "#f59e0b", "Nicotine exposure raises long-term arterial plaque risk.")
        )
        if (lipidWeight != 0) heartFactors.add(ContributingFactor("Cholesterol Panel", lipidWeight, "#8b5cf6", "Incorporates entered Total/HDL/LDL cholesterol values."))

        val heartPrediction = RiskPrediction(
            riskPercentage = heartRisk,
            riskLevel = getRiskLevel(heartRisk),
            confidenceScore = 0,
            predictionMethod = "Rule-Based Screening Score",
            isExperimental = true,
            missingMeasurements = heartMissing,
            clinicalLimitations = "Experimental screening score; comprehensive ASCVD assessment requires lipid subfractions and ECG/clinical evaluation.",
            primaryInsight = when {
                heartRisk >= 70 -> "Multiple cardiovascular risk factors detected. Schedule a physician evaluation promptly."
                heartRisk >= 30 -> "Moderate cardiovascular risk indicators present; prioritize aerobic fitness and lipid/BP control."
                else -> "Current baseline cardiovascular risk indicators are lower."
            },
            contributingFactors = heartFactors,
            recommendation = if (heartRisk >= 50) "Schedule a formal cardiovascular lipid & ECG evaluation with a physician and eliminate tobacco exposure." else "Continue aerobic exercise, balanced nutrition, and routine preventive check-ups."
        )

        val ext = generateExtendedPredictions(data)
        val formatter = SimpleDateFormat("MMM d, yyyy", Locale.US)
        val dateString = formatter.format(Date())

        return PredictionResults(
            diabetes = diabetesPrediction,
            hypertension = htnPrediction,
            heartDisease = heartPrediction,
            stroke = ext.first,
            kidneyDisease = ext.second,
            respiratory = ext.third,
            dateGenerated = dateString
        )
    }
}
