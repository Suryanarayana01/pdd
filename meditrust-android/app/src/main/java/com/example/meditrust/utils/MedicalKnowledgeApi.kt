package com.example.meditrust.utils

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale

enum class MedicalQueryIntent {
    GREETING,
    PERSONAL_ASSESSMENT,
    MEDICINE,
    DISEASE_OR_SYMPTOM,
    GENERAL
}

data class MedlinePlusTopic(
    val title: String,
    val summary: String,
    val sourceUrl: String,
    val icd10Code: String = ""
)

data class OpenFdaDrugInfo(
    val queryName: String,
    val brandNames: List<String>,
    val genericNames: List<String>,
    val purposeOrIndications: String,
    val warnings: String,
    val adverseReactions: String,
    val reportedEvents: List<Pair<String, Int>>,
    val sourceUrl: String = "https://open.fda.gov/apis/drug/label/"
)

data class MedicalKnowledgeContext(
    val intent: MedicalQueryIntent,
    val searchTerm: String,
    val medlinePlus: MedlinePlusTopic? = null,
    val openFda: OpenFdaDrugInfo? = null,
    val attemptedLookup: Boolean = false,
    val apiError: String? = null
) {
    val foundAny: Boolean get() = medlinePlus != null || openFda != null
}

object MedicalKnowledgeApi {
    private val medicineKeywords = listOf(
        "medicine", "medication", "medications", "drug", "drugs", "tablet", "tablets",
        "pill", "pills", "capsule", "syrup", "antibiotic", "painkiller", "side effect",
        "side effects", "adverse event", "adverse reaction", "warning", "warnings",
        "dosage", "overdose", "interaction", "openfda", "fda", "metformin", "ibuprofen",
        "acetaminophen", "paracetamol", "aspirin", "amoxicillin", "atorvastatin",
        "lisinopril", "losartan", "amlodipine", "omeprazole", "pantoprazole",
        "azithromycin", "cetirizine", "insulin", "levothyroxine", "clopidogrel",
        "albuterol", "salbutamol", "prednisone"
    )

    private val diseaseSymptomKeywords = listOf(
        "what is", "what are", "tell me about", "explain", "symptom", "symptoms",
        "disease", "condition", "disorder", "syndrome", "illness", "infection",
        "prevent", "prevention", "treatment", "causes of", "signs of", "diabetes",
        "hypertension", "heart disease", "stroke", "kidney", "asthma", "copd",
        "migraine", "fever", "headache", "fatigue", "nausea", "cough", "anemia",
        "thyroid", "arthritis", "pneumonia", "dengue", "malaria"
    )

    private val personalKeywords = listOf(
        "my prediction", "my risk", "my assessment", "my health score", "my vitals",
        "my bmi", "my blood pressure", "my sugar", "my diabetes", "my heart",
        "my stroke", "my kidney", "my respiratory", "overall prediction", "overall health"
    )

    private val greetingKeywords = listOf(
        "hello", "hi", "hey", "good morning", "good afternoon", "good evening", "who are you"
    )

    private val stopPhrases = listOf(
        "can you tell me about", "please tell me about", "tell me more about",
        "tell me about", "what are the side effects of", "what are side effects of",
        "side effects of", "side effects for", "what are the warnings for",
        "warnings for", "warnings of", "what are the symptoms of",
        "what are symptoms of", "symptoms of", "signs and symptoms of", "signs of",
        "causes of", "prevention of", "how to prevent", "treatment for",
        "information about", "information on", "is used for", "used for",
        "what is", "what are", "explain", "define", "about", "medicine",
        "medication", "drug", "tablet", "pill", "disease", "condition", "please"
    )

    private val intlToUsGeneric = mapOf(
        "paracetamol" to "acetaminophen",
        "salbutamol" to "albuterol",
        "adrenaline" to "epinephrine",
        "frusemide" to "furosemide",
        "lignocaine" to "lidocaine"
    )

    fun classifyIntent(rawQuery: String): MedicalQueryIntent {
        val q = rawQuery.trim().lowercase(Locale.US)
        if (greetingKeywords.any { q == it || q.startsWith("$it ") }) return MedicalQueryIntent.GREETING
        if (personalKeywords.any { q.contains(it) }) return MedicalQueryIntent.PERSONAL_ASSESSMENT
        if (medicineKeywords.any { q.contains(it) }) return MedicalQueryIntent.MEDICINE
        if (diseaseSymptomKeywords.any { q.contains(it) }) return MedicalQueryIntent.DISEASE_OR_SYMPTOM
        return MedicalQueryIntent.GENERAL
    }

    fun extractSearchTerm(rawQuery: String): String {
        var cleaned = rawQuery.lowercase(Locale.US)
            .replace(Regex("[?!.,;:\"'()\\[\\]{}]"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
        for (phrase in stopPhrases.sortedByDescending { it.length }) {
            cleaned = cleaned.replace(Regex("\\b${Regex.escape(phrase)}\\b", RegexOption.IGNORE_CASE), " ")
        }
        cleaned = cleaned
            .replace(Regex("\\b(the|a|an|and|or|for|of|with|my|is|are|can|i|take|do|does|mean|how|to|why|warnings|warning|side|effects|effect|adverse|events|event|reactions|reaction|uses|used|treat|symptoms|symptom|signs)\\b"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
        return cleaned.ifBlank { rawQuery.trim() }
    }

    private fun stripHtml(html: String): String {
        return html
            .replace(Regex("<style[\\s\\S]*?</style>", RegexOption.IGNORE_CASE), " ")
            .replace(Regex("<script[\\s\\S]*?</script>", RegexOption.IGNORE_CASE), " ")
            .replace(Regex("</(p|li|h1|h2|h3|h4|tr|div)>", RegexOption.IGNORE_CASE), "\n")
            .replace(Regex("<br\\s*/?>", RegexOption.IGNORE_CASE), "\n")
            .replace(Regex("<[^>]+>"), " ")
            .replace("&nbsp;", " ")
            .replace("&amp;", "&")
            .replace("&lt;", "<")
            .replace("&gt;", ">")
            .replace("&quot;", "\"")
            .replace("&#39;", "'")
            .replace(Regex("[ \\t]+"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
    }

    private fun truncate(text: String, maxChars: Int): String {
        val clean = text.replace(Regex("\\s+"), " ").trim()
        return if (clean.length <= maxChars) clean else clean.take(maxChars).trimEnd() + "..."
    }

    private fun httpGet(urlStr: String): Pair<Int, String> {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 6000
            readTimeout = 6000
        }
        val code = conn.responseCode
        val stream = if (code in 200..299) conn.inputStream else conn.errorStream
        val body = stream?.bufferedReader()?.use { it.readText() } ?: ""
        return code to body
    }

    fun queryMedlinePlusTopic(term: String): MedlinePlusTopic? {
        val cleanTerm = term.trim()
        if (cleanTerm.length < 2) return null

        val encoded = URLEncoder.encode(cleanTerm, "UTF-8")
        val ctUrl = "https://clinicaltables.nlm.nih.gov/api/conditions/v3/search?terms=$encoded&ef=primary_name,consumer_name,icd10cm_codes,info_link_data&maxList=3"
        val (code, body) = httpGet(ctUrl)
        if (code !in 200..299 || body.isBlank()) return null

        val root = JSONArray(body)
        val count = root.optInt(0, 0)
        val extras = root.optJSONObject(2) ?: return null
        if (count <= 0) return null

        val title = extras.optJSONArray("consumer_name")?.optString(0)?.takeIf { it.isNotBlank() }
            ?: extras.optJSONArray("primary_name")?.optString(0)?.takeIf { it.isNotBlank() }
            ?: cleanTerm
        val icdRaw = extras.optJSONArray("icd10cm_codes")?.optString(0, "") ?: ""
        val firstIcd = icdRaw.split(",").map { it.trim() }.firstOrNull { it.isNotBlank() } ?: ""
        val rawLink = extras.optJSONArray("info_link_data")?.optJSONArray(0)?.optJSONArray(0)?.optString(0, "") ?: ""
        val fallbackUrl = if (rawLink.isNotBlank()) {
            rawLink.replace("http://www.nlm.nih.gov/medlineplus", "https://medlineplus.gov")
        } else {
            "https://medlineplus.gov/search/?query=$encoded"
        }

        if (firstIcd.isNotBlank()) {
            try {
                val mpUrl = "https://connect.medlineplus.gov/service?mainSearchCriteria.v.cs=2.16.840.1.113883.6.90&mainSearchCriteria.v.c=${URLEncoder.encode(firstIcd, "UTF-8")}&knowledgeResponseType=application/json"
                val (mpCode, mpBody) = httpGet(mpUrl)
                if (mpCode in 200..299 && mpBody.isNotBlank()) {
                    val entry = JSONObject(mpBody).optJSONObject("feed")?.optJSONArray("entry")?.optJSONObject(0)
                    val summaryHtml = entry?.optJSONObject("summary")?.optString("_value", "") ?: ""
                    if (summaryHtml.isNotBlank()) {
                        val linkHref = entry?.optJSONArray("link")?.optJSONObject(0)?.optString("href", fallbackUrl) ?: fallbackUrl
                        val mpTitle = entry?.optJSONObject("title")?.optString("_value", title) ?: title
                        return MedlinePlusTopic(
                            title = mpTitle,
                            summary = truncate(stripHtml(summaryHtml), 600),
                            sourceUrl = linkHref.substringBefore("?"),
                            icd10Code = firstIcd
                        )
                    }
                }
            } catch (_: Exception) {
                // Fall back to NLM Clinical Tables link
            }
        }

        return MedlinePlusTopic(
            title = title,
            summary = "Matched NLM/MedlinePlus health topic: $title${if (firstIcd.isNotBlank()) " (ICD-10-CM: $firstIcd)" else ""}.",
            sourceUrl = fallbackUrl,
            icd10Code = firstIcd
        )
    }

    fun queryOpenFdaDrug(term: String): OpenFdaDrugInfo? {
        val tokens = term.lowercase(Locale.US)
            .split(Regex("\\s+"))
            .map { it.replace(Regex("[^a-z0-9-]"), "") }
            .filter { it.length >= 3 }
        val candidates = linkedSetOf<String>()
        if (term.trim().length >= 3) candidates.add(term.trim())
        tokens.forEach { t ->
            candidates.add(t)
            intlToUsGeneric[t]?.let { candidates.add(it) }
        }

        for (candidate in candidates) {
            val safe = candidate.replace(Regex("[^a-zA-Z0-9\\s-]"), "").trim()
            if (safe.length < 2) continue
            val qEnc = URLEncoder.encode("\"$safe\"", "UTF-8")

            var labelObj: JSONObject? = null
            try {
                val (lCode, lBody) = httpGet("https://api.fda.gov/drug/label.json?search=(openfda.generic_name:$qEnc+OR+openfda.brand_name:$qEnc)&limit=1")
                if (lCode in 200..299 && lBody.isNotBlank()) {
                    labelObj = JSONObject(lBody).optJSONArray("results")?.optJSONObject(0)
                }
            } catch (_: Exception) {}

            val events = mutableListOf<Pair<String, Int>>()
            try {
                val (eCode, eBody) = httpGet("https://api.fda.gov/drug/event.json?search=patient.drug.medicinalproduct:$qEnc&count=patient.reaction.reactionmeddrapt.exact&limit=5")
                if (eCode in 200..299 && eBody.isNotBlank()) {
                    val arr = JSONObject(eBody).optJSONArray("results")
                    if (arr != null) {
                        for (i in 0 until minOf(5, arr.length())) {
                            val item = arr.optJSONObject(i) ?: continue
                            val t = item.optString("term", "")
                            val c = item.optInt("count", 0)
                            if (t.isNotBlank()) events.add(t to c)
                        }
                    }
                }
            } catch (_: Exception) {}

            if (labelObj != null || events.isNotEmpty()) {
                val openfda = labelObj?.optJSONObject("openfda")
                val brands = jsonArrayStrings(openfda?.optJSONArray("brand_name"), 3)
                val generics = jsonArrayStrings(openfda?.optJSONArray("generic_name"), 3)
                val purpose = firstArrayString(labelObj, listOf("purpose", "indications_and_usage"))
                val warnings = firstArrayString(labelObj, listOf("boxed_warning", "warnings_and_cautions", "warnings", "stop_use"))
                val adverse = firstArrayString(labelObj, listOf("adverse_reactions"))

                return OpenFdaDrugInfo(
                    queryName = candidate,
                    brandNames = brands,
                    genericNames = generics,
                    purposeOrIndications = if (purpose.isNotBlank()) truncate(purpose, 360) else "",
                    warnings = if (warnings.isNotBlank()) truncate(warnings, 400) else "",
                    adverseReactions = if (adverse.isNotBlank()) truncate(adverse, 340) else "",
                    reportedEvents = events
                )
            }
        }
        return null
    }

    private fun jsonArrayStrings(arr: JSONArray?, limit: Int): List<String> {
        if (arr == null) return emptyList()
        val list = mutableListOf<String>()
        for (i in 0 until minOf(limit, arr.length())) {
            val s = arr.optString(i, "").trim()
            if (s.isNotBlank()) list.add(s)
        }
        return list
    }

    private fun firstArrayString(obj: JSONObject?, keys: List<String>): String {
        if (obj == null) return ""
        for (k in keys) {
            val s = obj.optJSONArray(k)?.optString(0, "")?.trim() ?: ""
            if (s.isNotBlank()) return s
        }
        return ""
    }

    suspend fun fetchKnowledge(rawQuery: String): MedicalKnowledgeContext = withContext(Dispatchers.IO) {
        val intent = classifyIntent(rawQuery)
        val term = extractSearchTerm(rawQuery)
        if (intent == MedicalQueryIntent.GREETING) {
            return@withContext MedicalKnowledgeContext(intent, term, attemptedLookup = false)
        }

        var mp: MedlinePlusTopic? = null
        var fda: OpenFdaDrugInfo? = null
        var err: String? = null

        try {
            if (intent == MedicalQueryIntent.MEDICINE) {
                fda = queryOpenFdaDrug(term)
                mp = queryMedlinePlusTopic(term)
            } else {
                mp = queryMedlinePlusTopic(term)
                if (mp == null && intent == MedicalQueryIntent.GENERAL) {
                    fda = queryOpenFdaDrug(term)
                }
            }
        } catch (e: Exception) {
            err = e.localizedMessage
        }

        MedicalKnowledgeContext(
            intent = intent,
            searchTerm = term,
            medlinePlus = mp,
            openFda = fda,
            attemptedLookup = true,
            apiError = err
        )
    }

    fun formatPromptReference(knowledge: MedicalKnowledgeContext): String {
        val parts = mutableListOf<String>()
        knowledge.medlinePlus?.let { mp ->
            parts.add("[MedlinePlus Reference - ${mp.title}]\nSummary: ${mp.summary}\nSource URL: ${mp.sourceUrl}")
        }
        knowledge.openFda?.let { fda ->
            val evText = if (fda.reportedEvents.isNotEmpty()) {
                fda.reportedEvents.joinToString(", ") { "${it.first.lowercase(Locale.US)} (${it.second})" }
            } else "None listed"
            parts.add(
                listOfNotNull(
                    "[openFDA Drug Reference - ${fda.queryName}]",
                    "Generic(s): ${fda.genericNames.joinToString(", ").ifBlank { "N/A" }}",
                    "Brand(s): ${fda.brandNames.joinToString(", ").ifBlank { "N/A" }}",
                    fda.purposeOrIndications.takeIf { it.isNotBlank() }?.let { "Purpose/Indications: $it" },
                    fda.warnings.takeIf { it.isNotBlank() }?.let { "Warnings: $it" },
                    fda.adverseReactions.takeIf { it.isNotBlank() }?.let { "Side Effects: $it" },
                    "FAERS Reported Events (not proof of causation): $evText",
                    "Source URL: ${fda.sourceUrl}"
                ).joinToString("\n")
            )
        }
        return if (parts.isEmpty()) "" else "Verified External Medical References:\n${parts.joinToString("\n\n")}"
    }

    fun buildSourcesFooter(knowledge: MedicalKnowledgeContext): String {
        val links = mutableListOf<String>()
        knowledge.medlinePlus?.let {
            links.add("• MedlinePlus (NIH/NLM — ${it.title}): ${it.sourceUrl}")
        }
        knowledge.openFda?.let {
            links.add("• openFDA Drug Label & Adverse Event Data: ${it.sourceUrl}")
        }
        return if (links.isEmpty()) "" else "\n\nSources:\n${links.joinToString("\n")}"
    }

    fun formatOfflineAnswer(knowledge: MedicalKnowledgeContext): String {
        val sections = mutableListOf<String>()
        knowledge.medlinePlus?.let { mp ->
            sections.add("MedlinePlus Health Information — ${mp.title}\n\n${mp.summary}")
        }
        knowledge.openFda?.let { fda ->
            val lines = mutableListOf(
                "openFDA Medication Information — ${fda.genericNames.firstOrNull() ?: fda.brandNames.firstOrNull() ?: fda.queryName.uppercase(Locale.US)}"
            )
            if (fda.genericNames.isNotEmpty() || fda.brandNames.isNotEmpty()) {
                lines.add("• Generic: ${fda.genericNames.joinToString(", ").ifBlank { "N/A" }} | Brand(s): ${fda.brandNames.joinToString(", ").ifBlank { "N/A" }}")
            }
            if (fda.purposeOrIndications.isNotBlank()) lines.add("• Indications / Purpose: ${fda.purposeOrIndications}")
            if (fda.warnings.isNotBlank()) lines.add("• Key Warnings: ${fda.warnings}")
            if (fda.adverseReactions.isNotBlank()) lines.add("• Labeled Side Effects: ${fda.adverseReactions}")
            if (fda.reportedEvents.isNotEmpty()) {
                lines.add("• Reported FAERS Events: ${fda.reportedEvents.joinToString(", ") { "${it.first.lowercase(Locale.US)} (${it.second})" }}")
                lines.add("Note: openFDA adverse event reports show submitted reports and do NOT prove the medicine caused these reactions.")
            }
            sections.add(lines.joinToString("\n\n"))
        }
        sections.add("Medical Safety Notice: General patient education only—not a medical diagnosis or prescription. Do not stop prescribed medication without consulting a qualified healthcare professional.")
        return sections.joinToString("\n\n") + buildSourcesFooter(knowledge)
    }
}
