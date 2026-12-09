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

data class DoctorProfile(
    val uid: String = "",
    val doctorId: String = uid,
    val name: String = "",
    val email: String = "",
    val phone: String = "",
    val specialization: String = "General Medicine",
    val specialty: String = "General Medicine",
    val qualification: String = "MBBS, MD",
    val experience: String = "5 Yrs",
    val yearsOfExperience: Int = 5,
    val medicalLicenseNumber: String = "MED-VERIFIED",
    val hospital: String = "MediTrust Healthcare Network",
    val location: String = "MediTrust Healthcare Network",
    val profileImage: String = "",
    val availability: String = "Mon - Sat, 09:00 AM - 05:00 PM",
    val isAvailable: Boolean = true,
    val isActive: Boolean = true,
    val gender: String = "Doctor",
    val role: String = "doctor",
    val rating: Double = 4.9,
    val reviews: Int = 25,
    val fee: Int = 800,
    val createdAt: String = ""
)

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

data class Appointment(
    val id: String = "",
    val appointmentId: String = id,
    val doctorId: String = "",
    val doctorName: String = "",
    val doctorSpecialization: String = "General Medicine",
    val doctorHospital: String = "MediTrust Healthcare Network",
    val patientId: String = "",
    val patientName: String = "",
    val patientEmail: String = "",
    val patientPhone: String = "",
    val patientAge: String = "30",
    val patientGender: String = "Patient",
    val patientBloodType: String = "O+",
    val date: String = "Today",
    val startTime: String = "10:00 AM",
    val endTime: String = "10:30 AM",
    val appointmentDate: String = date,
    val appointmentTime: String = startTime,
    val reason: String = "Consultation Request",
    val notes: String = "",
    val type: String = "Video",
    val status: String = "PENDING", // PENDING, CONFIRMED, REJECTED, COMPLETED, CANCELLED
    val meetingId: String = "",
    val meetingLink: String = "",
    val callStartedAt: String = "",
    val callEndedAt: String = "",
    val durationMinutes: Int = 0,
    val recommendation: String = "",
    val prescriptionNotes: String = "",
    val createdAt: String = "",
    val updatedAt: String = ""
)

data class DoctorPatientRelation(
    val id: String = "",
    val doctorId: String = "",
    val doctorName: String = "",
    val doctorSpecialization: String = "General Medicine",
    val doctorHospital: String = "MediTrust Healthcare Network",
    val patientId: String = "",
    val patientName: String = "",
    val patientEmail: String = "",
    val patientPhone: String = "",
    val patientAge: String = "",
    val patientGender: String = "",
    val patientBloodType: String = "O+",
    val symptoms: List<String> = emptyList(),
    val predictionName: String = "",
    val predictionProbability: Int = 50,
    val reason: String = "",
    val appointmentDate: String = "Today",
    val appointmentTime: String = "10:00 AM",
    val type: String = "Video",
    val status: String = "pending",
    val meetingId: String = "",
    val meetingLink: String = "",
    val recommendation: String = "",
    val prescriptionNotes: String = "",
    val createdAt: String = "",
    val updatedAt: String = ""
)

data class TimeSlot(
    val time: String,
    val isBooked: Boolean = false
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
    val symptoms: List<String>
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("age", age)
            put("gender", gender)
            put("height", height)
            put("weight", weight)
            put("bloodPressure", bloodPressure)
            put("bloodSugar", bloodSugar)
            put("heartRate", heartRate)
            put("smokingStatus", smokingStatus)
            put("exerciseFrequency", exerciseFrequency)
            put("symptoms", JSONArray(symptoms))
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
                symptoms = symptomsList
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
    val primaryInsight: String = "",
    val contributingFactors: List<ContributingFactor> = emptyList(),
    val recommendation: String = ""
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("riskPercentage", riskPercentage)
            put("riskLevel", riskLevel)
            put("confidenceScore", confidenceScore)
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
            return RiskPrediction(
                riskPercentage = json.optInt("riskPercentage", 0),
                riskLevel = json.optString("riskLevel", "Low"),
                confidenceScore = json.optInt("confidenceScore", 0),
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
    val dateGenerated: String
) {
    fun toJsonObject(): JSONObject {
        return JSONObject().apply {
            put("diabetes", diabetes.toJsonObject())
            put("hypertension", hypertension.toJsonObject())
            put("heartDisease", heartDisease.toJsonObject())
            put("dateGenerated", dateGenerated)
        }
    }

    companion object {
        fun fromJsonObject(json: JSONObject): PredictionResults {
            return PredictionResults(
                diabetes = RiskPrediction.fromJsonObject(json.getJSONObject("diabetes")),
                hypertension = RiskPrediction.fromJsonObject(json.getJSONObject("hypertension")),
                heartDisease = RiskPrediction.fromJsonObject(json.getJSONObject("heartDisease")),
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
