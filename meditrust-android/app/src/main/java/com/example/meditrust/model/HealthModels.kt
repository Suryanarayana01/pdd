package com.example.meditrust.model

import org.json.JSONArray
import org.json.JSONObject

data class UserProfile(
    val uid: String = "",
    val name: String = "",
    val email: String = "",
    val mobile: String = "",
    val role: String = "patient",
    val passwordHash: String = "",
    val age: String = "",
    val gender: String = "",
    val bloodGroup: String = "",
    val specialization: String = "",
    val specialty: String = "",
    val medicalLicenseNumber: String = "",
    val hospital: String = "",
    val yearsOfExperience: Int = 0
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("uid", uid)
            put("name", name)
            put("email", email)
            put("mobile", mobile)
            put("role", role)
            put("passwordHash", passwordHash)
            put("age", age)
            put("gender", gender)
            put("bloodGroup", bloodGroup)
            put("specialization", specialization)
            put("medicalLicenseNumber", medicalLicenseNumber)
            put("hospital", hospital)
            put("yearsOfExperience", yearsOfExperience)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): UserProfile {
            val normRole = "patient"
            return UserProfile(
                uid = json.optString("uid", ""),
                name = json.optString("name", ""),
                email = json.optString("email", ""),
                mobile = json.optString("mobile", ""),
                role = normRole,
                passwordHash = "",
                age = json.optString("age", ""),
                gender = json.optString("gender", ""),
                bloodGroup = json.optString("bloodGroup", ""),
                specialization = json.optString("specialization", ""),
                specialty = json.optString("specialty", json.optString("specialization", "")),
                medicalLicenseNumber = json.optString("medicalLicenseNumber", json.optString("licenseNumber", "")),
                hospital = json.optString("hospital", ""),
                yearsOfExperience = json.optInt("yearsOfExperience", 0)
            )
        }
    }
}

data class PatientProfile(
    val uid: String = "",
    val name: String = "",
    val email: String = "",
    val phone: String = "",
    val age: String = "",
    val gender: String = "",
    val bloodGroup: String = "",
    val role: String = "patient"
)

data class AssessmentData(
    val age: String,
    val gender: String,
    val height: String,
    val weight: String,
    val bloodPressure: String,
    val bloodSugar: String,
    val heartRate: String,
    val smokingStatus: String,
    val exerciseFrequency: String,
    val symptoms: List<String>,
    val glucoseType: String = "Fasting",
    val familyHistory: String = "",
    val totalCholesterol: String = "",
    val hdlCholesterol: String = "",
    val ldlCholesterol: String = "",
    val hba1c: String = "",
    val serumCreatinine: String = "",
    val egfr: String = "",
    val uacr: String = "",
    val spo2: String = "",
    val previousMedicalHistory: String = "",
    val medicationHistory: String = "",
    val strokeTiaHistory: Boolean = false,
    val atrialFibrillationHistory: Boolean = false,
    val respiratoryHistory: String = "",
    val moodState: String = "Balanced / Neutral",
    val stressLevel: Int = 4,
    val sleepHours: String = "7",
    val sleepQuality: String = "Restful",
    val socialEngagement: String = "Moderate",
    val focusEnergy: String = "Moderate",
    val behavioralTriggers: String = ""
) {
    fun clinicalDetailsToJson(): JSONObject {
        return JSONObject().apply {
            put("glucoseType", glucoseType)
            put("familyHistory", familyHistory)
            put("totalCholesterol", totalCholesterol)
            put("hdlCholesterol", hdlCholesterol)
            put("ldlCholesterol", ldlCholesterol)
            put("hba1c", hba1c)
            put("serumCreatinine", serumCreatinine)
            put("egfr", egfr)
            put("uacr", uacr)
            put("spo2", spo2)
            put("previousMedicalHistory", previousMedicalHistory)
            put("medicationHistory", medicationHistory)
            put("strokeTiaHistory", strokeTiaHistory)
            put("atrialFibrillationHistory", atrialFibrillationHistory)
            put("respiratoryHistory", respiratoryHistory)
            put("moodState", moodState)
            put("stressLevel", stressLevel)
            put("sleepHours", sleepHours)
            put("sleepQuality", sleepQuality)
            put("socialEngagement", socialEngagement)
            put("focusEnergy", focusEnergy)
            put("behavioralTriggers", behavioralTriggers)
        }
    }

    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("age", age)
            put("gender", gender)
            put("height", height)
            put("weight", weight)
            put("bloodPressure", bloodPressure)
            put("bloodSugar", bloodSugar)
            put("glucoseType", glucoseType)
            put("heartRate", heartRate)
            put("smokingStatus", smokingStatus)
            put("exerciseFrequency", exerciseFrequency)
            put("symptoms", JSONArray(symptoms))
            put("familyHistory", familyHistory)
            put("totalCholesterol", totalCholesterol)
            put("hdlCholesterol", hdlCholesterol)
            put("ldlCholesterol", ldlCholesterol)
            put("hba1c", hba1c)
            put("serumCreatinine", serumCreatinine)
            put("egfr", egfr)
            put("uacr", uacr)
            put("spo2", spo2)
            put("previousMedicalHistory", previousMedicalHistory)
            put("medicationHistory", medicationHistory)
            put("strokeTiaHistory", strokeTiaHistory)
            put("atrialFibrillationHistory", atrialFibrillationHistory)
            put("respiratoryHistory", respiratoryHistory)
            put("moodState", moodState)
            put("stressLevel", stressLevel)
            put("sleepHours", sleepHours)
            put("sleepQuality", sleepQuality)
            put("socialEngagement", socialEngagement)
            put("focusEnergy", focusEnergy)
            put("behavioralTriggers", behavioralTriggers)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): AssessmentData {
            val symptomsJson = json.optJSONArray("symptoms")
            val symptomsList = mutableListOf<String>()
            if (symptomsJson != null) {
                for (i in 0 until symptomsJson.length()) {
                    symptomsList.add(symptomsJson.getString(i))
                }
            }
            return AssessmentData(
                age = json.optString("age", ""),
                gender = json.optString("gender", ""),
                height = json.optString("height", ""),
                weight = json.optString("weight", ""),
                bloodPressure = json.optString("bloodPressure", ""),
                bloodSugar = json.optString("bloodSugar", ""),
                heartRate = json.optString("heartRate", ""),
                smokingStatus = json.optString("smokingStatus", "Never"),
                exerciseFrequency = json.optString("exerciseFrequency", "Weekly"),
                symptoms = symptomsList,
                glucoseType = json.optString("glucoseType", "Fasting").ifBlank { "Fasting" },
                familyHistory = json.optString("familyHistory", ""),
                totalCholesterol = json.optString("totalCholesterol", ""),
                hdlCholesterol = json.optString("hdlCholesterol", ""),
                ldlCholesterol = json.optString("ldlCholesterol", ""),
                hba1c = json.optString("hba1c", ""),
                serumCreatinine = json.optString("serumCreatinine", ""),
                egfr = json.optString("egfr", ""),
                uacr = json.optString("uacr", ""),
                spo2 = json.optString("spo2", ""),
                previousMedicalHistory = json.optString("previousMedicalHistory", ""),
                medicationHistory = json.optString("medicationHistory", ""),
                strokeTiaHistory = json.optBoolean("strokeTiaHistory", false),
                atrialFibrillationHistory = json.optBoolean("atrialFibrillationHistory", false),
                respiratoryHistory = json.optString("respiratoryHistory", ""),
                moodState = json.optString("moodState", "Balanced / Neutral").ifBlank { "Balanced / Neutral" },
                stressLevel = json.optInt("stressLevel", 4),
                sleepHours = json.optString("sleepHours", "7").ifBlank { "7" },
                sleepQuality = json.optString("sleepQuality", "Restful").ifBlank { "Restful" },
                socialEngagement = json.optString("socialEngagement", "Moderate").ifBlank { "Moderate" },
                focusEnergy = json.optString("focusEnergy", "Moderate").ifBlank { "Moderate" },
                behavioralTriggers = json.optString("behavioralTriggers", "")
            )
        }
    }
}

data class ContributingFactor(
    val name: String,
    val weight: Int,
    val color: String,
    val description: String
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("name", name)
            put("weight", weight)
            put("color", color)
            put("description", description)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): ContributingFactor {
            return ContributingFactor(
                name = json.optString("name", ""),
                weight = json.optInt("weight", 0),
                color = json.optString("color", "#000000"),
                description = json.optString("description", "")
            )
        }
    }
}

data class RiskPrediction(
    val riskPercentage: Int = 0,
    val riskLevel: String = "Low",
    val confidenceScore: Int = 0,
    val predictionMethod: String = "",
    val isExperimental: Boolean = true,
    val insufficientDataForReliableScreening: Boolean = false,
    val missingMeasurements: List<String> = emptyList(),
    val clinicalLimitations: String = "",
    val primaryInsight: String = "",
    val contributingFactors: List<ContributingFactor> = emptyList(),
    val recommendation: String = ""
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("riskPercentage", riskPercentage)
            put("riskLevel", riskLevel)
            put("confidenceScore", confidenceScore)
            if (predictionMethod.isNotBlank()) put("predictionMethod", predictionMethod)
            put("isExperimental", isExperimental)
            put("insufficientDataForReliableScreening", insufficientDataForReliableScreening)
            if (missingMeasurements.isNotEmpty()) put("missingMeasurements", JSONArray(missingMeasurements))
            if (clinicalLimitations.isNotBlank()) put("clinicalLimitations", clinicalLimitations)
            put("primaryInsight", primaryInsight)
            put("recommendation", recommendation)
            val factorsArray = JSONArray()
            contributingFactors.forEach { factorsArray.put(it.toJsonObject()) }
            put("contributingFactors", factorsArray)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): RiskPrediction {
            val factorsJson = json.optJSONArray("contributingFactors")
            val factorsList = mutableListOf<ContributingFactor>()
            if (factorsJson != null) {
                for (i in 0 until factorsJson.length()) {
                    factorsList.add(ContributingFactor.fromJsonObject(factorsJson.getJSONObject(i)))
                }
            }
            val missingArr = json.optJSONArray("missingMeasurements")
            val missingList = mutableListOf<String>()
            if (missingArr != null) {
                for (i in 0 until missingArr.length()) {
                    val m = missingArr.optString(i, "")
                    if (m.isNotBlank()) missingList.add(m)
                }
            }
            return RiskPrediction(
                riskPercentage = json.optInt("riskPercentage", 0),
                riskLevel = json.optString("riskLevel", "Low"),
                confidenceScore = json.optInt("confidenceScore", 0),
                predictionMethod = json.optString("predictionMethod", ""),
                isExperimental = json.optBoolean("isExperimental", true),
                insufficientDataForReliableScreening = json.optBoolean("insufficientDataForReliableScreening", false),
                missingMeasurements = missingList,
                clinicalLimitations = json.optString("clinicalLimitations", ""),
                primaryInsight = json.optString("primaryInsight", ""),
                contributingFactors = factorsList,
                recommendation = json.optString("recommendation", "")
            )
        }
    }
}

data class PredictionResults(
    val diabetes: RiskPrediction,
    val hypertension: RiskPrediction,
    val heartDisease: RiskPrediction,
    val stroke: RiskPrediction? = null,
    val kidneyDisease: RiskPrediction? = null,
    val respiratory: RiskPrediction? = null,
    val dateGenerated: String
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("diabetes", diabetes.toJsonObject())
            put("hypertension", hypertension.toJsonObject())
            put("heartDisease", heartDisease.toJsonObject())
            if (stroke != null) put("stroke", stroke.toJsonObject())
            if (kidneyDisease != null) put("kidneyDisease", kidneyDisease.toJsonObject())
            if (respiratory != null) put("respiratory", respiratory.toJsonObject())
            put("dateGenerated", dateGenerated)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): PredictionResults {
            return PredictionResults(
                diabetes = RiskPrediction.fromJsonObject(json.getJSONObject("diabetes")),
                hypertension = RiskPrediction.fromJsonObject(json.getJSONObject("hypertension")),
                heartDisease = RiskPrediction.fromJsonObject(json.getJSONObject("heartDisease")),
                stroke = json.optJSONObject("stroke")?.let { RiskPrediction.fromJsonObject(it) },
                kidneyDisease = json.optJSONObject("kidneyDisease")?.let { RiskPrediction.fromJsonObject(it) },
                respiratory = json.optJSONObject("respiratory")?.let { RiskPrediction.fromJsonObject(it) },
                dateGenerated = json.optString("dateGenerated", "")
            )
        }
    }
}

data class NotificationItem(
    val id: String,
    val title: String,
    val message: String,
    val timestamp: String,
    val isRead: Boolean,
    val type: String
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("title", title)
            put("message", message)
            put("timestamp", timestamp)
            put("isRead", isRead)
            put("type", type)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): NotificationItem {
            return NotificationItem(
                id = json.optString("id", ""),
                title = json.optString("title", ""),
                message = json.optString("message", ""),
                timestamp = json.optString("timestamp", ""),
                isRead = json.optBoolean("isRead", false),
                type = json.optString("type", "")
            )
        }
    }
}

data class ReminderItem(
    val id: String,
    val title: String,
    val hour: Int,
    val minute: Int,
    val isEnabled: Boolean
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("title", title)
            put("hour", hour)
            put("minute", minute)
            put("isEnabled", isEnabled)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): ReminderItem {
            return ReminderItem(
                id = json.optString("id", ""),
                title = json.optString("title", ""),
                hour = json.optInt("hour", 0),
                minute = json.optInt("minute", 0),
                isEnabled = json.optBoolean("isEnabled", true)
            )
        }
    }
}

data class FeedbackItem(
    val id: String,
    val rating: Int,
    val category: String,
    val message: String,
    val timestamp: String,
    val email: String
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("rating", rating)
            put("category", category)
            put("message", message)
            put("timestamp", timestamp)
            put("email", email)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): FeedbackItem {
            return FeedbackItem(
                id = json.optString("id", ""),
                rating = json.optInt("rating", 5),
                category = json.optString("category", "Other"),
                message = json.optString("message", ""),
                timestamp = json.optString("timestamp", ""),
                email = json.optString("email", "")
            )
        }
    }
}
