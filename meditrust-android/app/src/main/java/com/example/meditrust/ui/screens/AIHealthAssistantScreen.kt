package com.example.meditrust.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.navigation.NavController
import com.example.meditrust.BuildConfig
import com.example.meditrust.data.SharedPreferencesManager
import com.example.meditrust.model.AssessmentData
import com.example.meditrust.model.PredictionResults
import com.example.meditrust.ui.theme.*
import com.example.meditrust.utils.MedicalKnowledgeApi
import com.example.meditrust.utils.MedicalQueryIntent
import com.example.meditrust.utils.MockAIEngine
import com.example.meditrust.viewmodel.HealthViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.Locale
import androidx.compose.ui.text.style.TextOverflow

data class ChatMessage(
    val sender: String, // "user" or "ai"
    val content: String,
    val isEmergency: Boolean = false,
    val provider: String = "clinical-engine"
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AIHealthAssistantScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val predictionResults = healthViewModel.predictionResults.collectAsState().value
    val assessmentData = healthViewModel.assessmentData.collectAsState().value
    val listState = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val prefs = remember { SharedPreferencesManager(context) }

    var savedKey by remember { mutableStateOf(prefs.getGeminiApiKey()) }
    val activeApiKey = savedKey.ifBlank { BuildConfig.GEMINI_API_KEY }
    val isGeminiConnected = activeApiKey.isNotBlank()
    var showKeyDialog by remember { mutableStateOf(false) }
    var isThinking by remember { mutableStateOf(false) }

    var textInput by remember { mutableStateOf("") }
    val messages = remember {
        mutableStateListOf(
            ChatMessage(
                sender = "ai",
                provider = if (activeApiKey.isNotBlank()) "gemini" else "clinical-engine",
                content = "Hello! I am your MindTrack AI Mental Wellness & Health Assistant powered by Gemini with local clinical fallback. Ask me about mood, stress, sleep, 6 physical risk profiles, symptoms, or preventive steps."
            )
        )
    }

    val suggestQuestions = remember(predictionResults, assessmentData) {
        val list = mutableListOf<String>()
        if (predictionResults != null) {
            list.add("Explain my overall prediction results")
            list.add("Guide me through breathing & CBT grounding")
            list.add("Why is my diabetes risk ${predictionResults.diabetes.riskLevel.lowercase()}?")
            list.add("What does my heart disease risk mean?")
        } else {
            list.add("Guide me through breathing & CBT grounding")
            list.add("What do my health assessment results mean?")
        }
        list.add("What are signs of a medical emergency?")
        list
    }

    fun handleSend(question: String) {
        val trimmed = question.trim()
        if (trimmed.isBlank() || isThinking) return
        val recentHistory = messages.toList()
        messages.add(ChatMessage(sender = "user", content = trimmed))
        textInput = ""

        scope.launch {
            if (messages.isNotEmpty()) {
                listState.animateScrollToItem(messages.size - 1)
            }
            isThinking = true
            val answer = askGeminiOrFallback(
                query = trimmed,
                recentMessages = recentHistory,
                results = predictionResults,
                assessment = assessmentData,
                apiKey = activeApiKey
            )
            messages.add(answer)
            isThinking = false
            listState.animateScrollToItem(messages.size - 1)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = "AI Health Assistant",
                            fontWeight = FontWeight.Bold,
                            fontSize = 17.sp,
                            color = DarkNavy
                        )
                        Text(
                            text = if (isGeminiConnected) "Gemini 2.5 Flash Connected" else "Offline Clinical Mode • Tap Key",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = if (isGeminiConnected) EmeraldAlert else SlateMedium
                        )
                    }
                },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack,
                            contentDescription = "Back",
                            tint = DarkNavy
                        )
                    }
                },
                actions = {
                    IconButton(onClick = { showKeyDialog = true }) {
                        Icon(
                            imageVector = Icons.Default.Key,
                            contentDescription = "Configure Gemini Key",
                            tint = MedicalTeal
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        containerColor = BackgroundLight
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            // Medical Disclaimer Banner
            Card(
                colors = CardDefaults.cardColors(containerColor = AmberAlertBg),
                shape = RoundedCornerShape(0.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(
                        imageVector = Icons.Default.Warning,
                        contentDescription = "Disclaimer",
                        tint = AmberAlert,
                        modifier = Modifier.size(18.dp).padding(top = 1.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Disclaimer: This AI Health Assistant provides informational guidance only and is not a substitute for professional medical advice. Seek immediate medical care for emergencies.",
                        fontSize = 11.sp,
                        color = DarkNavy.copy(alpha = 0.9f),
                        style = LocalTextStyle.current.copy(lineHeight = 14.sp),
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            // Message Bubble list
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                contentPadding = PaddingValues(vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(messages) { msg ->
                    ChatBubble(message = msg)
                }
            }

            // Suggestion Chips list
            if (suggestQuestions.isNotEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color.White)
                        .padding(vertical = 8.dp, horizontal = 12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        suggestQuestions.take(2).forEach { q ->
                            Surface(
                                shape = RoundedCornerShape(20.dp),
                                color = MedicalTealLight,
                                modifier = Modifier
                                    .clickable { handleSend(q) }
                                    .padding(vertical = 2.dp)
                            ) {
                                Text(
                                    text = q,
                                    color = MedicalTealDark,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                                )
                            }
                        }
                    }
                }
            }

            // Bottom Input Section
            Surface(
                tonalElevation = 8.dp,
                color = Color.White,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp)
                        .navigationBarsPadding(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = textInput,
                        onValueChange = { textInput = it },
                        placeholder = { Text("Ask a health question...", fontSize = 13.sp) },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = DarkNavy,
                            unfocusedTextColor = DarkNavy,
                            cursorColor = MedicalTeal,
                            focusedBorderColor = MedicalTeal,
                            unfocusedBorderColor = SlateLight
                        ),
                        shape = RoundedCornerShape(24.dp),
                        modifier = Modifier.weight(1f),
                        maxLines = 3
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    IconButton(
                        onClick = { handleSend(textInput) },
                        enabled = textInput.isNotBlank() && !isThinking,
                        colors = IconButtonDefaults.iconButtonColors(
                            containerColor = MedicalTeal,
                            disabledContainerColor = SlateLight
                        ),
                        modifier = Modifier.size(48.dp)
                    ) {
                        if (isThinking) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                strokeWidth = 2.dp,
                                color = Color.White
                            )
                        } else {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Send,
                                contentDescription = "Send",
                                tint = Color.White
                            )
                        }
                    }
                }
            }
        }
    }

    if (showKeyDialog) {
        var keyDraft by remember { mutableStateOf(savedKey) }
        Dialog(onDismissRequest = { showKeyDialog = false }) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                modifier = Modifier.fillMaxWidth().padding(8.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text(
                        text = "Connect Google Gemini",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = DarkNavy
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Paste your Gemini API key from Google AI Studio (stored locally on this device only).",
                        fontSize = 12.sp,
                        color = SlateMedium
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    OutlinedTextField(
                        value = keyDraft,
                        onValueChange = { keyDraft = it },
                        label = { Text("Gemini API Key") },
                        visualTransformation = PasswordVisualTransformation(),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp)
                    )
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { showKeyDialog = false },
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("Cancel")
                        }
                        Button(
                            onClick = {
                                prefs.saveGeminiApiKey(keyDraft)
                                savedKey = prefs.getGeminiApiKey()
                                showKeyDialog = false
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("Save", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}

suspend fun askGeminiOrFallback(
    query: String,
    recentMessages: List<ChatMessage>,
    results: PredictionResults?,
    assessment: AssessmentData?,
    apiKey: String
): ChatMessage {
    val q = query.lowercase(Locale.US)
    val emergencyKeywords = listOf(
        "chest pain", "shortness of breath", "dizziness", "heart attack", "stroke",
        "paralysis", "bleeding", "unconscious", "cannot breathe", "fainting",
        "self-harm", "crisis thoughts", "suicide", "kill myself",
        "seizure", "numbness", "severe pain"
    )
    if (emergencyKeywords.any { q.contains(it) }) {
        return processQuestion(query, results, assessment)
    }

    val knowledge = MedicalKnowledgeApi.fetchKnowledge(query)
    val externalRefText = MedicalKnowledgeApi.formatPromptReference(knowledge)

    if (apiKey.isNotBlank()) {
        val geminiReply: String? = withContext(Dispatchers.IO) {
            try {
                val encodedKey = URLEncoder.encode(apiKey.trim(), "UTF-8")
                val url = URL("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$encodedKey")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    setRequestProperty("Content-Type", "application/json")
                    connectTimeout = 10000
                    readTimeout = 12000
                    doOutput = true
                }

                val patientCtx = if (results != null && assessment != null) {
                    val allConditions = MockAIEngine.getAllConditionEntries(results, assessment)
                        .joinToString("\n") { (label, pred) ->
                            "- $label: ${pred.riskPercentage}% (${pred.riskLevel}) | ${pred.primaryInsight}"
                        }
                    val mw = com.example.meditrust.utils.ClinicalEvaluation.evaluateMentalWellness(assessment)
                    "Patient Vitals: Age ${assessment.age}, Gender ${assessment.gender}, BP ${assessment.bloodPressure} mmHg, Glucose ${assessment.bloodSugar} mg/dL, HR ${assessment.heartRate} bpm, Smoking=${assessment.smokingStatus}, Exercise=${assessment.exerciseFrequency}, Mood=${assessment.moodState}, Stress=${assessment.stressLevel}/10, Sleep=${assessment.sleepHours}h (${assessment.sleepQuality}), Focus=${assessment.focusEnergy}, MentalWellness=${mw.overallWellnessScore}/100, Symptoms=${assessment.symptoms.joinToString(", ").ifBlank { "None" }}\nAI Risk Predictions:\n$allConditions"
                } else {
                    "No health assessment submitted yet."
                }
                val combinedContext = listOf(patientCtx, externalRefText).filter { it.isNotBlank() }.joinToString("\n\n")

                val historyText = recentMessages.takeLast(6).joinToString("\n") { m ->
                    val who = if (m.sender == "user") "Patient" else "Assistant"
                    "$who: ${m.content}"
                }

                val safetyInstruction = "You are MindTrack AI Mental Wellness & Health Assistant for patients. Use the patient mood/stress/sleep telemetry, physical assessment context, and verified MedlinePlus/openFDA references provided below. Never provide definitive diagnoses, prescribe dosages, or tell patients to stop prescribed medication. Clearly state that openFDA adverse event reports do not prove causation. If external lookup returned no matching record for a medicine or disease, clearly say so instead of inventing medical facts. Include source URLs when provided."

                val payload = JSONObject().apply {
                    put("system_instruction", JSONObject().apply {
                        put("parts", JSONArray().put(JSONObject().put("text", safetyInstruction)))
                    })
                    put("contents", JSONArray().put(JSONObject().apply {
                        put("role", "user")
                        put("parts", JSONArray().put(JSONObject().put("text", "$combinedContext\n\nRecent Chat:\n$historyText\n\nPatient Question: $query")))
                    }))
                    put("generationConfig", JSONObject().apply {
                        put("temperature", 0.3)
                        put("maxOutputTokens", 620)
                    })
                }

                conn.outputStream.use { os ->
                    os.write(payload.toString().toByteArray(Charsets.UTF_8))
                }

                if (conn.responseCode in 200..299) {
                    val responseStr = conn.inputStream.bufferedReader().use { it.readText() }
                    val json = JSONObject(responseStr)
                    val replyText = json.optJSONArray("candidates")
                        ?.optJSONObject(0)
                        ?.optJSONObject("content")
                        ?.optJSONArray("parts")
                        ?.optJSONObject(0)
                        ?.optString("text", "")
                        ?.trim()
                    if (!replyText.isNullOrBlank()) {
                        if (knowledge.foundAny && !replyText.contains("http")) {
                            replyText + MedicalKnowledgeApi.buildSourcesFooter(knowledge)
                        } else {
                            replyText
                        }
                    } else null
                } else null
            } catch (e: Exception) {
                android.util.Log.w("MediTrustGemini", "Gemini fallback: ${e.message}")
                null
            }
        }
        if (!geminiReply.isNullOrBlank()) {
            return ChatMessage(sender = "ai", content = geminiReply, provider = "gemini")
        }
    }

    val personalFallback = processQuestion(query, results, assessment)
    val isGenericOrMissingPersonal = personalFallback.content.startsWith("I can explain details regarding") ||
        personalFallback.content.startsWith("I don't have your health assessment")

    if (!isGenericOrMissingPersonal && knowledge.intent != MedicalQueryIntent.MEDICINE) {
        return if (knowledge.foundAny) {
            personalFallback.copy(content = personalFallback.content + MedicalKnowledgeApi.buildSourcesFooter(knowledge))
        } else {
            personalFallback
        }
    }

    if (knowledge.foundAny) {
        return ChatMessage(
            sender = "ai",
            content = MedicalKnowledgeApi.formatOfflineAnswer(knowledge),
            provider = "clinical-engine"
        )
    }

    if (knowledge.attemptedLookup && (knowledge.intent == MedicalQueryIntent.MEDICINE || knowledge.intent == MedicalQueryIntent.DISEASE_OR_SYMPTOM || knowledge.intent == MedicalQueryIntent.GENERAL)) {
        return ChatMessage(
            sender = "ai",
            content = "I could not find verified information for \"${knowledge.searchTerm}\" in MedlinePlus or openFDA. Please double-check the spelling of the condition, symptom, or medicine name, or consult a qualified healthcare professional.",
            provider = "clinical-engine"
        )
    }

    return personalFallback
}

@Composable
fun ChatBubble(message: ChatMessage) {
    val isUser = message.sender == "user"
    val bubbleColor = if (isUser) MedicalTeal else if (message.isEmergency) RoseAlertBg else Color.White
    val textColor = if (isUser) Color.White else DarkNavy
    val align = if (isUser) Alignment.End else Alignment.Start
    val shape = if (isUser) {
        RoundedCornerShape(16.dp, 16.dp, 0.dp, 16.dp)
    } else {
        RoundedCornerShape(16.dp, 16.dp, 16.dp, 0.dp)
    }

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = align
    ) {
        Card(
            colors = CardDefaults.cardColors(containerColor = bubbleColor),
            shape = shape,
            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
            modifier = Modifier.widthIn(max = 290.dp)
        ) {
            Column(modifier = Modifier.padding(14.dp)) {
                if (message.isEmergency) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(bottom = 6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Warning,
                            contentDescription = "Emergency Alert",
                            tint = RoseAlert,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "EMERGENCY ALERT",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = RoseAlert
                        )
                    }
                }
                Text(
                    text = message.content,
                    color = textColor,
                    fontSize = 13.sp,
                    style = LocalTextStyle.current.copy(lineHeight = 18.sp)
                )
            }
        }
    }
}

fun processQuestion(
    query: String,
    results: PredictionResults?,
    assessment: com.example.meditrust.model.AssessmentData?
): ChatMessage {
    val q = query.trim().lowercase(Locale.US)

    // 1. Emergency symptoms check
    val emergencyKeywords = listOf(
        "chest pain", "shortness of breath", "dizziness", "heart attack", "stroke", 
        "paralysis", "bleeding", "unconscious", "cannot breathe", "fainting", 
        "seizure", "numbness", "severe pain"
    )
    if (emergencyKeywords.any { q.contains(it) }) {
        return ChatMessage(
            sender = "ai",
            content = "CRITICAL WARNING: The symptoms you described (such as chest pain, shortness of breath, dizziness) can be signs of a life-threatening medical emergency. Do NOT wait. Please dial emergency support (112 or local dispatch) immediately or go to the nearest emergency facility.",
            isEmergency = true
        )
    }

    // 2. Greeting check
    val greetingKeywords = listOf("hello", "hi", "hey", "good morning", "good afternoon", "good evening", "help", "who are you")
    if (greetingKeywords.any { q == it || q.startsWith("$it ") }) {
        val greetText = if (results != null) {
            "Hello! I am your MindTrack AI Mental Wellness & Health Assistant. I have your latest check-in ready (Diabetes ${results.diabetes.riskPercentage}%, Hypertension ${results.hypertension.riskPercentage}%, Heart Disease ${results.heartDisease.riskPercentage}%). Ask about mood, stress, sleep, diseases/symptoms (MedlinePlus), or medications (openFDA)."
        } else {
            "Hello! I am your MindTrack AI Mental Wellness & Health Assistant. I track real-time mood, stress, sleep, and behavioral triggers alongside 6 clinical conditions. You can also look up MedlinePlus & openFDA references."
        }
        return ChatMessage(sender = "ai", content = greetText)
    }

    // 2B. Mental health / mood / stress / sleep crisis or guidance
    if (q.contains("self-harm") || q.contains("suicide") || q.contains("kill myself") || q.contains("crisis thoughts")) {
        return ChatMessage(
            sender = "ai",
            isEmergency = true,
            content = "URGENT MENTAL HEALTH CRISIS ALERT: Please call Tele-MANAS (India) at 14416 or 1800-891-4416 immediately for free 24/7 confidential counselor support, or dial 112."
        )
    }
    if ((q.contains("mood") || q.contains("stress") || q.contains("anxiety") || q.contains("sleep") || q.contains("burnout") || q.contains("mental")) && assessment != null) {
        val mw = com.example.meditrust.utils.ClinicalEvaluation.evaluateMentalWellness(assessment)
        return ChatMessage(
            sender = "ai",
            content = "MindTrack Mental Wellness Summary (Wellness Index: ${mw.overallWellnessScore}/100):\n" +
                "• Mood: ${assessment.moodState} | Stress: ${assessment.stressLevel}/10 | Sleep: ${assessment.sleepHours}h (${assessment.sleepQuality})\n" +
                "• ${mw.stressBurnout.title}: ${mw.stressBurnout.score}% (${mw.stressBurnout.level})\n" +
                "• ${mw.anxietyIndex.title}: ${mw.anxietyIndex.score}% (${mw.anxietyIndex.level})\n" +
                "• ${mw.moodBalance.title}: ${mw.moodBalance.score}% (${mw.moodBalance.level})\n\n" +
                "${mw.stressBurnout.recommendation} Need urgent support? Call Tele-MANAS 14416."
        )
    }

    if (q.contains("breathing") || q.contains("cbt") || q.contains("grounding") || q.contains("reframe") || q.contains("meditation")) {
        return ChatMessage(
            sender = "ai",
            content = "MindTrack Guided Relief & CBT Toolkit:\n" +
                "• 4-4-4-4 Box Breathing: Inhale 4s -> Hold 4s -> Exhale 4s -> Rest 4s (repeat 4 cycles).\n" +
                "• 5-4-3-2-1 Grounding: Name 5 things you see, 4 things you feel, 3 sounds you hear, 2 scents, and 1 calming truth.\n" +
                "• CBT Thought Reframe: Identify the anxious thought -> list evidence against it -> choose one balanced next step.\n\n" +
                "Need urgent emotional support? Call Tele-MANAS (India) at 14416 anytime."
        )
    }

    // 3. Normal reference ranges check
    if (q.contains("normal") || q.contains("target") || q.contains("range")) {
        return ChatMessage(
            sender = "ai",
            content = "Standard Adult Reference Ranges (for educational comparison):\n" +
                    "• Blood Pressure: Normal < 120/80 mmHg (Elevated 120-129 systolic; Stage 1 >= 130/80)\n" +
                    "• Fasting Blood Sugar: Normal 70-99 mg/dL (Prediabetes 100-125; Diabetes range >= 126)\n" +
                    "• Resting Heart Rate: Typical adult resting range is 60-100 bpm\n" +
                    "• Body Mass Index (BMI): Healthy target is generally 18.5-24.9 kg/m²\n\n" +
                    "Your physician may set personalized targets based on age and medical history."
        )
    }

    // 4. Health Score formula explanation
    if (q.contains("how is") || q.contains("health score") || q.contains("calculated")) {
        return ChatMessage(
            sender = "ai",
            content = "Your Overall Health Index is computed as 100 minus the average of your predicted condition risks. Each risk model weighs clinical thresholds such as systolic blood pressure, fasting glucose, BMI, age, smoking status, exercise frequency, and reported symptoms."
        )
    }

    // 5. No prediction results check
    if (results == null || assessment == null) {
        return ChatMessage(
            sender = "ai",
            content = "I don't have your health assessment or prediction data yet. Please go to the 'Health Check' tab and submit your vitals (blood pressure, sugar, symptoms) so I can explain your risks and offer tailored lifestyle guidance."
        )
    }

    // 3. Explain Diabetes Risk
    if (q.contains("diabetes") || q.contains("sugar") || q.contains("glucose")) {
        val diabetes = results.diabetes
        val text = "Your Diabetes Risk is evaluated at ${diabetes.riskPercentage}% (${diabetes.riskLevel} Risk).\n\n" +
                "Why? ${diabetes.primaryInsight}\n\n" +
                "Key Factors:\n" +
                "- Fasting Blood Sugar: Influences risk by ${diabetes.contributingFactors.find { it.name.contains("Sugar") }?.weight ?: 0} weight points.\n" +
                "- BMI (Body Mass Index): Calculated from your weight and height. Currently has ${diabetes.contributingFactors.find { it.name.contains("BMI") }?.weight ?: 0} weight points.\n" +
                "- Exercise frequency: Modifies your score by ${diabetes.contributingFactors.find { it.name.contains("Activity") }?.weight ?: 0} points.\n\n" +
                "Recommendations: Increase physical activity (e.g. daily walking), reduce carbohydrates and refined sugar intake, and monitor glucose levels regularly."
        return ChatMessage(sender = "ai", content = text)
    }

    // 4. Explain Heart Disease Risk
    if (q.contains("heart") || q.contains("cardio") || q.contains("coronary")) {
        val heart = results.heartDisease
        val text = "Your Heart Disease Risk is evaluated at ${heart.riskPercentage}% (${heart.riskLevel} Risk).\n\n" +
                "Primary Insight: ${heart.primaryInsight}\n\n" +
                "Major Factors:\n" +
                "- Systolic Blood Pressure has a strong clinical weight of ${heart.contributingFactors.find { it.name.contains("Pressure") }?.weight ?: 0} points.\n" +
                "- Active symptoms like shortness of breath add ${heart.contributingFactors.find { it.name.contains("Symptoms") }?.weight ?: 0} points.\n" +
                "- Smoking status adds ${heart.contributingFactors.find { it.name.contains("Smoking") }?.weight ?: 0} weight points.\n\n" +
                "Recommendations: Cardio physical exercise (150 mins/week), maintain a low-sodium diet, avoid active or passive smoking, and keep blood pressure within normal ranges (<120/80 mmHg)."
        return ChatMessage(sender = "ai", content = text)
    }

    // 5. Explain Hypertension / Blood Pressure Risk
    if (q.contains("pressure") || q.contains("hypertension") || q.contains("bp")) {
        val htn = results.hypertension
        val text = "Your Hypertension Risk is evaluated at ${htn.riskPercentage}% (${htn.riskLevel} Risk).\n\n" +
                "Primary Insight: ${htn.primaryInsight}\n\n" +
                "Major Factors:\n" +
                "- Blood Pressure reading of ${assessment.bloodPressure} mmHg contributes ${htn.contributingFactors.find { it.name.contains("Pressure") }?.weight ?: 0} weight points.\n" +
                "- Age contributes ${htn.contributingFactors.find { it.name.contains("Age") }?.weight ?: 0} points.\n" +
                "- Smoking contributes ${htn.contributingFactors.find { it.name.contains("Smoking") }?.weight ?: 0} points.\n\n" +
                "Recommendations: Limit sodium intake (under 2,000 mg daily), manage emotional stress, limit alcohol, and maintain a healthy weight."
        return ChatMessage(sender = "ai", content = text)
    }

    // 6. Explain Stroke / Kidney / Respiratory risks
    val extEntries = com.example.meditrust.utils.MockAIEngine.getAllConditionEntries(results, assessment)
    if (q.contains("stroke") || q.contains("brain") || q.contains("neuro")) {
        val stroke = extEntries[3].second
        return ChatMessage(
            sender = "ai",
            content = "Your Stroke Risk is ${stroke.riskPercentage}% (${stroke.riskLevel} Risk).\n\n${stroke.primaryInsight}\n\nRecommendations: ${stroke.recommendation}"
        )
    }
    if (q.contains("kidney") || q.contains("renal")) {
        val kidney = extEntries[4].second
        return ChatMessage(
            sender = "ai",
            content = "Your Kidney Disease Risk is ${kidney.riskPercentage}% (${kidney.riskLevel} Risk).\n\n${kidney.primaryInsight}\n\nRecommendations: ${kidney.recommendation}"
        )
    }
    if (q.contains("respiratory") || q.contains("lung") || q.contains("cough") || q.contains("breath")) {
        val resp = extEntries[5].second
        return ChatMessage(
            sender = "ai",
            content = "Your Respiratory Illness Risk is ${resp.riskPercentage}% (${resp.riskLevel} Risk).\n\n${resp.primaryInsight}\n\nRecommendations: ${resp.recommendation}"
        )
    }

    // 7. Explain assessment results general
    if (q.contains("assessment") || q.contains("results") || q.contains("overall") || q.contains("prediction")) {
        val avgRisk = extEntries.sumOf { it.second.riskPercentage } / extEntries.size
        val healthScore = 100 - avgRisk
        val summaryLines = extEntries.joinToString("\n") { (label, p) ->
            "- $label: ${p.riskPercentage}% (${p.riskLevel})"
        }
        val text = "Based on your clinical assessment values:\n" +
                "- Age: ${assessment.age} years\n" +
                "- Gender: ${assessment.gender}\n" +
                "- Vitals: BP ${assessment.bloodPressure} mmHg, Glucose ${assessment.bloodSugar} mg/dL, Pulse ${assessment.heartRate} bpm\n" +
                "- Lifestyle: Smoking is ${assessment.smokingStatus}, Exercise is ${assessment.exerciseFrequency}\n\n" +
                "AI Predictions (${extEntries.size} Conditions):\n$summaryLines\n\n" +
                "Overall Health Index: $healthScore/100. Ask me about any of these 6 conditions for deeper details!"
        return ChatMessage(sender = "ai", content = text)
    }

    // 7. General answer
    val genericContent = "I can explain details regarding the following. Please select one of these topics or type a question:\n" +
            "1. 'Diabetes risk' or 'blood sugar influence'\n" +
            "2. 'Heart disease risk' or 'cardiovascular factors'\n" +
            "3. 'Hypertension risk' or 'blood pressure details'\n" +
            "4. 'Overall health assessment summary'\n\n" +
            "If you are currently experiencing chest pressure, severe dizziness, or breathing issues, please go to the emergency room immediately."
    return ChatMessage(sender = "ai", content = genericContent)
}
