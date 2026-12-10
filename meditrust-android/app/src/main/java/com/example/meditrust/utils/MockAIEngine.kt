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

    private fun parseBP(bp: String): Pair<Int, Int> {
        val parts = bp.split("/").map { it.toIntOrNull() ?: 120 }
        val sys = if (parts.isNotEmpty()) parts[0] else 120
        val dia = if (parts.size > 1) parts[1] else 80
        return Pair(sys, dia)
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
        val heightCm = data.height.toDoubleOrNull() ?: 170.0
        val weightKg = data.weight.toDoubleOrNull() ?: 70.0
        val bmi = if (heightCm > 0) weightKg / (heightCm / 100.0).pow(2) else 22.0
        val (sysBP, _) = parseBP(data.bloodPressure)
        val bloodSugar = data.bloodSugar.toIntOrNull() ?: 90

        val ageWeight = if (age > 50) 15 else if (age > 40) 10 else 5
        val bmiWeight = if (bmi > 30) 20 else if (bmi > 25) 10 else 0
        val sysBPWeight = if (sysBP > 140) 25 else if (sysBP > 130) 15 else 0
        val sugarWeight = if (bloodSugar > 125) 30 else if (bloodSugar > 100) 15 else 0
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
        val sysBP = w["sysBP"] ?: 120
        val bloodSugar = w["bloodSugar"] ?: 90
        val ageWeight = w["ageWeight"] ?: 5
        val bmiWeight = w["bmiWeight"] ?: 0
        val sysBPWeight = w["sysBPWeight"] ?: 0
        val sugarWeight = w["sugarWeight"] ?: 0
        val smokingWeight = w["smokingWeight"] ?: -5
        val exerciseWeight = w["exerciseWeight"] ?: 0

        val neuroSymptoms = data.symptoms.filter {
            it in setOf("Dizziness", "Tingling or Numbness", "Blurred Vision", "Headache")
        }
        val neuroWeight = if (neuroSymptoms.isNotEmpty()) 15 else 0
        val strokeRisk = max(5, min(95, 5 + ageWeight + sysBPWeight + smokingWeight + (sugarWeight / 2) + exerciseWeight + neuroWeight))
        val stroke = RiskPrediction(
            riskPercentage = strokeRisk,
            riskLevel = getRiskLevel(strokeRisk),
            confidenceScore = 0,
            primaryInsight = if (strokeRisk > 50) {
                "Elevated blood pressure and neuro-vascular risk factors warrant preventive clinical monitoring."
            } else {
                "Cerebrovascular risk indicators appear stable at current vital readings."
            },
            contributingFactors = listOf(
                ContributingFactor("Blood Pressure", sysBPWeight, "#6366f1", "Systolic BP of $sysBP mmHg is the primary cerebrovascular stress driver."),
                ContributingFactor("Smoking Status", smokingWeight, "#f59e0b", "Smoking status (${data.smokingStatus}) influences arterial stiffness and clotting risk."),
                ContributingFactor(
                    "Neurological Symptoms",
                    neuroWeight,
                    "#0ea5e9",
                    if (neuroSymptoms.isNotEmpty()) "Reported symptoms (${neuroSymptoms.joinToString(", ")}) raised vascular screening attention." else "No acute neuro-vascular symptoms reported."
                ),
                ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Exercise habit (${data.exerciseFrequency}) supports healthy cerebral circulation.")
            ),
            recommendation = if (strokeRisk > 50) {
                "Control systolic pressure consistently, stop tobacco exposure, and consult a physician if dizziness or numbness occurs."
            } else {
                "Stay physically active, keep blood pressure below 120/80 mmHg, and maintain steady hydration."
            }
        )

        val renalSymptoms = data.symptoms.filter {
            it in setOf("Frequent Urination", "Swelling in Legs or Ankles", "Fatigue", "Nausea")
        }
        val renalWeight = if (renalSymptoms.isNotEmpty()) 15 else 0
        val kidneyRisk = max(5, min(95, 5 + (ageWeight * 4 / 5) + (bmiWeight / 2) + sysBPWeight + sugarWeight + renalWeight))
        val kidney = RiskPrediction(
            riskPercentage = kidneyRisk,
            riskLevel = getRiskLevel(kidneyRisk),
            confidenceScore = 0,
            primaryInsight = if (kidneyRisk > 50) {
                "Combined glycemic and arterial pressure load can increase renal filtration stress."
            } else {
                "Metabolic and blood pressure burden on renal filtration remains low."
            },
            contributingFactors = listOf(
                ContributingFactor("Blood Sugar", sugarWeight, "#f43f5e", "Fasting glucose of $bloodSugar mg/dL directly affects kidney microvascular load."),
                ContributingFactor("Blood Pressure", sysBPWeight, "#10b981", "Systolic pressure of $sysBP mmHg impacts renal glomerular filtration."),
                ContributingFactor(
                    "Renal Symptoms",
                    renalWeight,
                    "#0ea5e9",
                    if (renalSymptoms.isNotEmpty()) "Reported indicators (${renalSymptoms.joinToString(", ")}) add screening weight." else "No renal warning symptoms reported."
                )
            ),
            recommendation = if (kidneyRisk > 50) {
                "Request a basic metabolic panel (creatinine/eGFR) and urine albumin check, stay hydrated, and control sugar & BP."
            } else {
                "Maintain healthy hydration, avoid unnecessary NSAID painkiller overuse, and keep balanced BP/glucose."
            }
        )

        val respSymptoms = data.symptoms.filter {
            it in setOf("Shortness of Breath", "Persistent Cough", "Sore Throat", "Fever", "Chest Pain")
        }
        val respSymptomWeight = if (respSymptoms.isNotEmpty()) min(25, respSymptoms.size * 10) else 0
        val respRisk = max(5, min(95, 10 + (ageWeight / 2) + smokingWeight + exerciseWeight + respSymptomWeight))
        val respiratory = RiskPrediction(
            riskPercentage = respRisk,
            riskLevel = getRiskLevel(respRisk),
            confidenceScore = 0,
            primaryInsight = if (respRisk > 50) {
                "Respiratory symptom flags or airway irritants indicate elevated pulmonary risk."
            } else {
                "Airway and cardiopulmonary activity indicators look stable."
            },
            contributingFactors = listOf(
                ContributingFactor(
                    "Airway Symptoms",
                    respSymptomWeight,
                    "#0ea5e9",
                    if (respSymptoms.isNotEmpty()) "Active symptoms (${respSymptoms.joinToString(", ")}) elevated airway screening." else "No acute respiratory symptoms reported."
                ),
                ContributingFactor("Smoking Exposure", smokingWeight, "#f59e0b", "Smoking status (${data.smokingStatus}) directly affects bronchial airway health."),
                ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Exercise frequency (${data.exerciseFrequency}) supports lung vital capacity.")
            ),
            recommendation = if (respRisk > 50) {
                "Avoid smoke or dust irritants, monitor breathing comfort, and consult a physician if coughing or breathlessness persists."
            } else {
                "Continue aerobic conditioning and clean-air habits to preserve strong lung capacity."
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
                put("heartRate", data.heartRate.toDoubleOrNull() ?: 70.0)
                put("smokingStatus", data.smokingStatus)
                put("exerciseFrequency", data.exerciseFrequency)
                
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
        val age = data.age.toIntOrNull() ?: 30
        val heightCm = data.height.toDoubleOrNull() ?: 170.0
        val weightKg = data.weight.toDoubleOrNull() ?: 70.0
        val bmi = if (heightCm > 0) weightKg / (heightCm / 100.0).pow(2) else 22.0
        val (sysBP, _) = parseBP(data.bloodPressure)
        val bloodSugar = data.bloodSugar.toIntOrNull() ?: 90

        val ageWeight = if (age > 50) 15 else if (age > 40) 10 else 5
        val bmiWeight = if (bmi > 30) 20 else if (bmi > 25) 10 else 0
        val sysBPWeight = if (sysBP > 140) 25 else if (sysBP > 130) 15 else 0
        val sugarWeight = if (bloodSugar > 125) 30 else if (bloodSugar > 100) 15 else 0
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

        var diabetesRisk = 10 + ageWeight + bmiWeight + sugarWeight + exerciseWeight + diabetesSymptomWeight
        diabetesRisk = max(5, min(95, diabetesRisk))

        val diabetesFactors = mutableListOf(
            ContributingFactor("Blood Sugar", sugarWeight, "#f43f5e", "Your fasting blood sugar of $bloodSugar mg/dL highly influences this score."),
            ContributingFactor("BMI", bmiWeight, "#f59e0b", String.format(Locale.US, "Your calculated BMI is %.1f.", bmi)),
            ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Your exercise frequency (${data.exerciseFrequency}) serves as a modifying factor.")
        )
        if (diabetesSymptomWeight > 0) {
            diabetesFactors.add(
                ContributingFactor(
                    "Metabolic Symptoms",
                    diabetesSymptomWeight,
                    "#0ea5e9",
                    "Reported symptoms (${metabolicSymptoms.joinToString(", ")}) correlate with glycemic variation."
                )
            )
        }

        val diabetesPrediction = RiskPrediction(
            riskPercentage = diabetesRisk,
            riskLevel = getRiskLevel(diabetesRisk),
            confidenceScore = 73,
            primaryInsight = when {
                diabetesRisk >= 70 -> "Elevated blood sugar and metabolic load indicate high diabetes risk."
                diabetesRisk >= 30 -> "Moderate metabolic indicators detected; preventive lifestyle adjustments advised."
                else -> "Healthy blood glucose and metabolic metrics indicate low risk."
            },
            contributingFactors = diabetesFactors,
            recommendation = if (diabetesRisk >= 50) "Adopt a low-glycemic Mediterranean diet, reduce refined carbohydrates, and engage in at least 150 minutes of weekly aerobic exercise." else "Maintain a balanced, nutrient-dense diet and continue regular physical activity to sustain optimal metabolic health."
        )

        var htnRisk = 15 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + exerciseWeight + htnSymptomWeight
        htnRisk = max(5, min(95, htnRisk))

        val htnFactors = mutableListOf(
            ContributingFactor("Blood Pressure", sysBPWeight, "#f43f5e", "Your systolic reading of $sysBP mmHg is a major factor."),
            ContributingFactor("Age", ageWeight, "#94a3b8", "Vascular elasticity typically decreases with age."),
            ContributingFactor("Smoking", smokingWeight, "#f59e0b", "Smoking status (${data.smokingStatus}) directly impacts arterial health.")
        )
        if (htnSymptomWeight > 0) {
            htnFactors.add(
                ContributingFactor(
                    "Vascular Symptoms",
                    htnSymptomWeight,
                    "#0ea5e9",
                    "Reported symptoms (${vascularSymptoms.joinToString(", ")}) can reflect blood pressure strain."
                )
            )
        }

        val htnPrediction = RiskPrediction(
            riskPercentage = htnRisk,
            riskLevel = getRiskLevel(htnRisk),
            confidenceScore = 74,
            primaryInsight = when {
                htnRisk >= 70 -> "Elevated systolic pressure and vascular stress factors increase hypertension risk."
                htnRisk >= 30 -> "Moderate blood pressure or lifestyle risk factors detected; regular monitoring recommended."
                else -> "Blood pressure is well within normal ranges."
            },
            contributingFactors = htnFactors,
            recommendation = if (htnRisk >= 50) "Reduce dietary sodium intake below 1,500mg/day, engage in daily stress-reduction practices, and monitor blood pressure bi-weekly." else "Maintain low-sodium dietary habits, stay hydrated, and continue routine blood pressure screenings."
        )

        var heartRisk = 5 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + (sugarWeight / 2) + exerciseWeight + heartSymptomWeight
        heartRisk = max(5, min(95, heartRisk))

        val heartPrediction = RiskPrediction(
            riskPercentage = heartRisk,
            riskLevel = getRiskLevel(heartRisk),
            confidenceScore = 69,
            primaryInsight = when {
                heartRisk >= 70 -> "Multiple compounding cardiovascular risk factors detected. Consult a physician."
                heartRisk >= 30 -> "Moderate cardiovascular risk indicators present; focus on regular aerobic activity and heart-healthy habits."
                else -> "Your overall cardiovascular profile is strong."
            },
            contributingFactors = listOf(
                ContributingFactor("Blood Pressure", sysBPWeight, "#f43f5e", "High blood pressure strains the heart over time."),
                ContributingFactor(
                    "Reported Symptoms",
                    heartSymptomWeight,
                    "#0ea5e9",
                    if (data.symptoms.isNotEmpty()) "Reported symptoms (${data.symptoms.joinToString(", ")}) influence cardiovascular scoring." else "No acute cardiac symptoms reported."
                ),
                ContributingFactor("Activity Level", exerciseWeight, "#10b981", "Regular exercise dramatically protects cardiovascular health."),
                ContributingFactor("Smoking", smokingWeight, "#f59e0b", "Nicotine exposure creates severe long-term cardiac risks.")
            ),
            recommendation = if (heartRisk > 50) "Schedule a comprehensive cardiovascular screening, adhere to heart-healthy dietary patterns, and eliminate tobacco exposure." else "Continue regular cardiovascular aerobic exercise, eat omega-3 rich foods, and maintain annual check-ups."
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
