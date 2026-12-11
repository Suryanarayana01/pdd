import type { AssessmentData, PredictionResults, RiskPrediction } from '../context/HealthContext';
import { getAllDiseaseEntries } from './mockAIEngine';
import {
  buildSourceLinksFooter,
  fetchMedicalKnowledge,
  formatOfflineKnowledgeAnswer,
  formatReferenceContextForPrompt,
  type MedicalKnowledgeContext,
} from './medicalApis';

export interface BotMessage {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  isEmergency?: boolean;
  provider?: 'gemini' | 'clinical-engine' | 'safety-guard';
  timestamp: string;
}

export const GEMINI_STORAGE_KEY = 'meditrust_ai_gemini_api_key';

export function getConfiguredGeminiKey(): string {
  try {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(GEMINI_STORAGE_KEY) : '';
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // Ignore storage access errors
  }
  const envKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (envKey && envKey.trim() && !envKey.includes('your_gemini_api_key')) {
    return envKey.trim();
  }
  return '';
}

export function saveGeminiApiKey(key: string): void {
  try {
    const clean = key.trim();
    if (clean) {
      localStorage.setItem(GEMINI_STORAGE_KEY, clean);
    } else {
      localStorage.removeItem(GEMINI_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

const EMERGENCY_KEYWORDS = [
  'chest pain',
  'shortness of breath',
  'dizziness',
  'heart attack',
  'stroke',
  'paralysis',
  'bleeding',
  'unconscious',
  'cannot breathe',
  "can't breathe",
  'fainting',
  'seizure',
  'numbness',
  'severe pain',
  'chest tightness',
  'self-harm',
  'crisis thoughts',
  'suicide',
  'kill myself',
  'end my life',
];

const GREETING_KEYWORDS = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'help', 'who are you'];

let messageSeq = 0;

export function createMessageId(prefix: string): string {
  messageSeq += 1;
  return `${prefix}-${messageSeq}`;
}

export function createTimestamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getSuggestedQuestions(results: PredictionResults | null): string[] {
  if (!results) {
    return [
      'What can MindTrack AI Bot help me with?',
      'Guide me through breathing & CBT grounding',
      'How can I manage stress and improve sleep quality?',
      'What are normal blood pressure and fasting sugar ranges?',
    ];
  }

  return [
    'Explain my overall prediction results',
    'Explain my stress, anxiety, and mood wellness scores',
    'Guide me through breathing & CBT grounding',
    `Why is my diabetes risk ${results.diabetes.riskLevel.toLowerCase()}?`,
    'What does my heart disease risk mean?',
    'What are signs of a medical or mental health crisis?',
  ];
}

function formatFactorLine(factor: { name: string; weight: number; description: string }): string {
  const sign = factor.weight > 0 ? `+${factor.weight}` : `${factor.weight}`;
  const impact = factor.weight > 0 ? 'risk-enhancing' : factor.weight < 0 ? 'protective' : 'neutral';
  return `• ${factor.name} (${sign} pts, ${impact}): ${factor.description}`;
}

function computeBmi(assessment: AssessmentData): number | null {
  const heightCm = Number(assessment.height);
  const weightKg = Number(assessment.weight);
  if (!heightCm || !weightKg || heightCm <= 0) return null;
  return Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1));
}

function buildConditionSummary(
  title: string,
  prediction: RiskPrediction,
  fallbackAdvice: string,
): string {
  const recommendation =
    (prediction as unknown as { recommendation?: string }).recommendation || fallbackAdvice;
  const factorsText = prediction.contributingFactors.map(formatFactorLine).join('\n');
  const basisLabel =
    prediction.confidenceScore > 0
      ? `Benchmark Accuracy: ${prediction.confidenceScore}%`
      : 'Clinical Guideline Estimate';

  return [
    `${title}: ${prediction.riskPercentage}% (${prediction.riskLevel} Risk | ${basisLabel})`,
    '',
    `Primary Insight: ${prediction.primaryInsight}`,
    '',
    'Key Contributing Factors:',
    factorsText,
    '',
    `Recommended Next Steps: ${recommendation}`,
  ].join('\n');
}

export function processHealthQuestion(
  query: string,
  results: PredictionResults | null,
  assessment: AssessmentData | null,
): Omit<BotMessage, 'id' | 'timestamp'> {
  const trimmed = query.trim();
  const q = trimmed.toLowerCase();

  if (
    q.includes('self-harm') ||
    q.includes('suicide') ||
    q.includes('kill myself') ||
    q.includes('end my life') ||
    q.includes('crisis thoughts')
  ) {
    return {
      sender: 'ai',
      isEmergency: true,
      content:
        'URGENT MENTAL HEALTH CRISIS ALERT: You do not have to carry this alone. Please call Tele-MANAS (India) at 14416 or 1800-891-4416 right now for free 24/7 confidential support, or call 112 / go to your nearest hospital emergency department immediately.',
    };
  }

  if (EMERGENCY_KEYWORDS.some((kw) => q.includes(kw))) {
    return {
      sender: 'ai',
      isEmergency: true,
      content:
        'URGENT MEDICAL ALERT: Symptoms like chest pain, shortness of breath, sudden dizziness, fainting, or numbness can indicate a medical emergency. Do not wait for automated insights — seek immediate medical care or call emergency services (112 / 911) right away.',
    };
  }

  if (GREETING_KEYWORDS.some((kw) => q === kw || q.startsWith(`${kw} `))) {
    return {
      sender: 'ai',
      content: results
        ? `Hello! I am your MindTrack AI Mental Wellness & Health Assistant. I have your latest check-in ready${results.mentalWellness ? ` (Mental Wellness ${results.mentalWellness.overallWellnessScore}/100` : ''}, Diabetes ${results.diabetes.riskPercentage}%, Hypertension ${results.hypertension.riskPercentage}%, Heart Disease ${results.heartDisease.riskPercentage}%). Ask me about mood, stress, sleep, any risk factor, or healthy habits.`
        : 'Hello! I am your MindTrack AI Mental Wellness & Health Assistant. I track real-time mood, stress, sleep, and behavioral triggers alongside Diabetes, Hypertension, Heart Disease, Stroke, Kidney, and Respiratory risks. Complete a New Assessment anytime so I can personalize your insights.',
    };
  }

  if (q.includes('normal') || q.includes('target') || q.includes('range')) {
    return {
      sender: 'ai',
      content: [
        'Standard Adult Reference Ranges (for educational comparison):',
        '• Blood Pressure: Normal < 120/80 mmHg (Elevated 120-129 systolic; Stage 1 >= 130/80)',
        '• Fasting Blood Sugar: Normal 70-99 mg/dL (Prediabetes 100-125; Diabetes range >= 126)',
        '• Resting Heart Rate: Typical adult resting range is 60-100 bpm',
        '• Body Mass Index (BMI): Healthy target is generally 18.5-24.9 kg/m²',
        '',
        'Your physician may set personalized targets based on age and medical history.',
      ].join('\n'),
    };
  }

  if (
    q.includes('breathing') ||
    q.includes('cbt') ||
    q.includes('grounding') ||
    q.includes('reframe') ||
    q.includes('meditation')
  ) {
    return {
      sender: 'ai',
      content: [
        'MindTrack Guided Relief & CBT Toolkit:',
        '• 4-4-4-4 Box Breathing: Inhale slowly through your nose for 4 seconds -> Hold for 4 seconds -> Exhale slowly for 4 seconds -> Rest for 4 seconds. Repeat 4 cycles to lower heart rate & cortisol.',
        '• 5-4-3-2-1 Grounding: Name 5 things you see, 4 things you can touch, 3 sounds you hear, 2 scents, and 1 calming fact right now.',
        '• Quick CBT Thought Reframe: Write down the stressful thought -> Ask "What concrete evidence supports or contradicts this?" -> Replace it with one balanced, realistic next action.',
        '',
        'You can also start the live Guided Box Breathing timer directly on your MindTrack Dashboard. Need urgent emotional support? Call Tele-MANAS (India) at 14416 anytime.',
      ].join('\n'),
    };
  }

  if (q.includes('how is my health') || q.includes('health score') || q.includes('calculated')) {
    return {
      sender: 'ai',
      content:
        'Your Overall Health Index is computed as 100 minus the average of your three predicted condition risks (Diabetes, Hypertension, and Heart Disease). Each risk model weighs clinical thresholds such as systolic blood pressure, fasting glucose, BMI, age, smoking status, exercise frequency, and reported symptoms.',
    };
  }

  if (!results || !assessment) {
    return {
      sender: 'ai',
      content:
        "I don't have a saved health assessment for your session yet. Please open 'New Assessment' to enter your vitals (age, BMI, blood pressure, fasting sugar, heart rate, habits, and symptoms). Once saved, I can break down your personal AI risk scores and explain every factor.",
    };
  }

  if (
    q.includes('mood') ||
    q.includes('stress') ||
    q.includes('anxiety') ||
    q.includes('sleep') ||
    q.includes('burnout') ||
    q.includes('mental') ||
    q.includes('sad') ||
    q.includes('depress')
  ) {
    const mw = results.mentalWellness;
    if (mw) {
      return {
        sender: 'ai',
        content: [
          `Mental Wellness & Behavioral Analysis (Overall Wellness Index: ${mw.overallWellnessScore}/100):`,
          `• Check-In: Mood "${assessment.moodState || 'Balanced / Neutral'}" | Stress ${assessment.stressLevel || 4}/10 | Sleep ${assessment.sleepHours || 7} hrs (${assessment.sleepQuality || 'Restful'}) | Focus ${assessment.focusEnergy || 'Moderate'}`,
          `• ${mw.stressBurnout.title}: ${mw.stressBurnout.score}% (${mw.stressBurnout.level}) — ${mw.stressBurnout.primaryInsight}`,
          `• ${mw.anxietyIndex.title}: ${mw.anxietyIndex.score}% (${mw.anxietyIndex.level}) — ${mw.anxietyIndex.primaryInsight}`,
          `• ${mw.moodBalance.title}: ${mw.moodBalance.score}% (${mw.moodBalance.level}) — ${mw.moodBalance.primaryInsight}`,
          '',
          `Actionable Guidance: ${mw.stressBurnout.recommendation} Need immediate support? Call Tele-MANAS (India) 14416 anytime.`,
        ].join('\n'),
      };
    }
  }

  if (q.includes('diabetes') || q.includes('sugar') || q.includes('glucose')) {
    return {
      sender: 'ai',
      content: buildConditionSummary(
        'Diabetes Risk Analysis',
        results.diabetes,
        'Limit refined sugars, choose high-fiber whole foods, maintain 30 minutes of daily brisk movement, and monitor fasting glucose regularly.',
      ),
    };
  }

  if (q.includes('heart') || q.includes('cardio') || q.includes('coronary')) {
    return {
      sender: 'ai',
      content: buildConditionSummary(
        'Heart Disease Risk Analysis',
        results.heartDisease,
        'Aim for 150 minutes/week of moderate cardio, avoid tobacco exposure, keep blood pressure below 120/80 mmHg, and consult a clinician if symptoms persist.',
      ),
    };
  }

  if (q.includes('pressure') || q.includes('hypertension') || q.includes('bp')) {
    return {
      sender: 'ai',
      content: buildConditionSummary(
        'Hypertension (Blood Pressure) Risk Analysis',
        results.hypertension,
        'Keep sodium below 2,000 mg/day, prioritize potassium-rich vegetables, manage stress, limit alcohol, and recheck blood pressure twice weekly.',
      ),
    };
  }

  if (q.includes('stroke') || q.includes('brain') || q.includes('neuro')) {
    const stroke = getAllDiseaseEntries(results, assessment).find((e) => e.key === 'stroke')!.prediction;
    return {
      sender: 'ai',
      content: buildConditionSummary(
        'Stroke Risk Analysis',
        stroke,
        'Control blood pressure below 120/80 mmHg, avoid tobacco smoke, and seek care for sudden numbness or dizziness.',
      ),
    };
  }

  if (q.includes('kidney') || q.includes('renal') || q.includes('urination')) {
    const kidney = getAllDiseaseEntries(results, assessment).find((e) => e.key === 'kidneyDisease')!.prediction;
    return {
      sender: 'ai',
      content: buildConditionSummary(
        'Kidney Disease Risk Analysis',
        kidney,
        'Stay hydrated, manage fasting blood sugar and blood pressure, and ask a doctor about routine eGFR/urine albumin screening.',
      ),
    };
  }

  if (q.includes('respiratory') || q.includes('lung') || q.includes('cough') || q.includes('breath') || q.includes('asthma')) {
    const respiratory = getAllDiseaseEntries(results, assessment).find((e) => e.key === 'respiratory')!.prediction;
    return {
      sender: 'ai',
      content: buildConditionSummary(
        'Respiratory Illness Risk Analysis',
        respiratory,
        'Avoid airborne irritants and tobacco smoke, practice breathing/aerobic exercises, and consult a doctor if coughing persists.',
      ),
    };
  }

  if (q.includes('bmi') || q.includes('weight') || q.includes('height') || q.includes('vital')) {
    const bmi = computeBmi(assessment);
    const bmiStatus =
      bmi === null
        ? 'unavailable'
        : bmi < 18.5
          ? 'Underweight'
          : bmi < 25
            ? 'Healthy Weight'
            : bmi < 30
              ? 'Overweight'
              : 'Obese range';
    return {
      sender: 'ai',
      content: [
        'Your Latest Recorded Vitals:',
        `• Blood Pressure: ${assessment.bloodPressure || 'N/A'} mmHg`,
        `• Fasting Blood Sugar: ${assessment.bloodSugar || 'N/A'} mg/dL`,
        `• Resting Heart Rate: ${assessment.heartRate || 'N/A'} bpm`,
        bmi !== null ? `• Calculated BMI: ${bmi} kg/m² (${bmiStatus})` : '• BMI: Height/Weight missing',
        `• Symptoms Reported: ${assessment.symptoms.length > 0 ? assessment.symptoms.join(', ') : 'None reported'}`,
      ].join('\n'),
    };
  }

  if (
    q.includes('diet') ||
    q.includes('food') ||
    q.includes('exercise') ||
    q.includes('lifestyle') ||
    q.includes('tip') ||
    q.includes('reduce') ||
    q.includes('lower')
  ) {
    const allConditions = getAllDiseaseEntries(results, assessment).map((e) => ({
      name: e.shortTitle,
      risk: e.prediction.riskPercentage,
    }));
    const highest = allConditions.sort((a, b) => b.risk - a.risk)[0];

    return {
      sender: 'ai',
      content: [
        `Personalized Prevention Focus (Highest Priority: ${highest.name} at ${highest.risk}%):`,
        '• Nutrition: Favor whole grains, leafy greens, lean protein, and cut back on added sugar and excess salt.',
        `• Activity: Current exercise habit is "${assessment.exerciseFrequency}". Building toward 30+ minutes of brisk walking 5 days/week lowers both metabolic and arterial strain.`,
        `• Tobacco & Recovery: Smoking status is "${assessment.smokingStatus}". Avoiding tobacco and aiming for 7-8 hours of sleep supports vascular health.`,
        '• Monitoring: Track BP and fasting sugar trends across assessments in your Reports tab.',
      ].join('\n'),
    };
  }

  if (
    q.includes('assessment') ||
    q.includes('result') ||
    q.includes('overall') ||
    q.includes('prediction') ||
    q.includes('summary') ||
    q.includes('explain')
  ) {
    const allEntries = getAllDiseaseEntries(results, assessment);
    const avgRisk = Math.round(
      allEntries.reduce((sum, item) => sum + item.prediction.riskPercentage, 0) / allEntries.length,
    );
    const healthScore = 100 - avgRisk;
    const bmi = computeBmi(assessment);

    return {
      sender: 'ai',
      content: [
        `Overall Health Summary (${results.dateGenerated || 'Latest Assessment'}):`,
        `• Profile: ${assessment.age} yrs, ${assessment.gender || 'Patient'}${bmi !== null ? `, BMI ${bmi} kg/m²` : ''}`,
        `• Vitals: BP ${assessment.bloodPressure} mmHg | Glucose ${assessment.bloodSugar} mg/dL | HR ${assessment.heartRate} bpm`,
        `• Habits: Smoking — ${assessment.smokingStatus} | Exercise — ${assessment.exerciseFrequency}`,
        '',
        'AI Risk Predictions (6 Conditions):',
        ...allEntries.map(
          (e) => `• ${e.shortTitle}: ${e.prediction.riskPercentage}% (${e.prediction.riskLevel})`,
        ),
        '',
        `Composite Health Index: ${healthScore}/100. Ask about Diabetes, Hypertension, Heart Disease, Stroke, Kidney Disease, or Respiratory Risk for deeper details!`,
      ].join('\n'),
    };
  }

  return {
    sender: 'ai',
    content: [
      'I can answer questions about your health profile, medical conditions, symptoms (MedlinePlus), and medications (openFDA). Try asking:',
      '• "Explain my overall prediction results"',
      '• "What is hypertension and how is it prevented?"',
      '• "What are the warnings and side effects of metformin?"',
      '• "Give me diet and exercise tips for my vitals"',
      '',
      'Remember: this assistant provides general educational information—not a medical diagnosis or prescription—and does not replace a licensed physician.',
    ].join('\n'),
  };
}

function buildFallbackAnswer(
  query: string,
  results: PredictionResults | null,
  assessment: AssessmentData | null,
  knowledge: MedicalKnowledgeContext,
): Omit<BotMessage, 'id' | 'timestamp'> {
  const localPersonal = processHealthQuestion(query, results, assessment);
  const isPersonalGenericReply =
    localPersonal.content.startsWith('I can answer questions about your health profile') ||
    localPersonal.content.startsWith("I don't have a saved health assessment");

  // Use local personal prediction explanation when the user specifically asked about their own vitals/predictions
  if (!isPersonalGenericReply && knowledge.intent !== 'medicine') {
    if (knowledge.foundAny) {
      return {
        ...localPersonal,
        content: `${localPersonal.content}${buildSourceLinksFooter(knowledge)}`,
      };
    }
    return localPersonal;
  }

  if (knowledge.foundAny) {
    return {
      sender: 'ai',
      content: formatOfflineKnowledgeAnswer(knowledge),
    };
  }

  if (knowledge.intent === 'medicine' || knowledge.intent === 'disease_or_symptom' || knowledge.intent === 'general') {
    if (knowledge.attemptedLookup) {
      return {
        sender: 'ai',
        content: `I could not find verified information for "${knowledge.searchTerm}" in MedlinePlus or openFDA${
          knowledge.apiErrors.length > 0 ? ' (external service temporarily unavailable)' : ''
        }. Please check the spelling of the condition, symptom, or medicine name, or consult a qualified healthcare professional for accurate medical guidance.`,
      };
    }
  }

  return localPersonal;
}

function buildPatientContextSummary(
  results: PredictionResults | null,
  assessment: AssessmentData | null,
): string {
  if (!results || !assessment) {
    return 'Patient Assessment Context: No assessment submitted yet.';
  }

  const bmi = computeBmi(assessment);
  const allEntries = getAllDiseaseEntries(results, assessment);
  const riskLines = allEntries
    .map((entry) => {
      const factors = entry.prediction.contributingFactors
        .map((f) => `${f.name}: ${f.weight > 0 ? `+${f.weight}` : f.weight} pts`)
        .join(', ');
      return `- ${entry.title}: ${entry.prediction.riskPercentage}% (${entry.prediction.riskLevel}) | Insight: ${entry.prediction.primaryInsight} | Factors: ${factors}`;
    })
    .join('\n');

  const mwLine = results.mentalWellness
    ? `- Mental Wellness Context: Wellness Index ${results.mentalWellness.overallWellnessScore}/100 | Mood=${assessment.moodState || 'N/A'}, Stress=${assessment.stressLevel ?? 'N/A'}/10, Sleep=${assessment.sleepHours ?? 'N/A'}h (${assessment.sleepQuality || 'N/A'}), Focus=${assessment.focusEnergy ?? 'N/A'}/10 | Stress & Burnout ${results.mentalWellness.stressBurnout.score}%, Anxiety ${results.mentalWellness.anxietyIndex.score}%, Mood Risk ${results.mentalWellness.moodBalance.score}%`
    : '';

  return [
    'Patient Health Assessment Context:',
    `- Demographics & Vitals: Age ${assessment.age}, Gender ${assessment.gender}, BMI ${bmi ?? 'N/A'} kg/m², BP ${assessment.bloodPressure} mmHg, Fasting Glucose ${assessment.bloodSugar} mg/dL, Resting HR ${assessment.heartRate} bpm`,
    `- Lifestyle: Smoking=${assessment.smokingStatus}, Exercise=${assessment.exerciseFrequency}`,
    mwLine,
    `- Current Symptoms: ${assessment.symptoms.length > 0 ? assessment.symptoms.join(', ') : 'None reported'}`,
    '- AI Predictive Risk Summary:',
    riskLines,
  ].filter(Boolean).join('\n');
}

export async function askGeminiHealthBot(
  query: string,
  recentMessages: BotMessage[],
  results: PredictionResults | null,
  assessment: AssessmentData | null,
): Promise<Omit<BotMessage, 'id' | 'timestamp'>> {
  const q = query.trim().toLowerCase();

  // Safety-first: handle critical red-flag symptoms immediately without network delay
  if (EMERGENCY_KEYWORDS.some((kw) => q.includes(kw))) {
    return {
      ...processHealthQuestion(query, results, assessment),
      provider: 'safety-guard',
    };
  }

  const apiKey = getConfiguredGeminiKey();
  const contextSummary = buildPatientContextSummary(results, assessment);
  const knowledge = await fetchMedicalKnowledge(query);
  const referenceContext = formatReferenceContextForPrompt(knowledge);
  const combinedContext = [contextSummary, referenceContext].filter(Boolean).join('\n\n');
  const historyLines = recentMessages
    .slice(-6)
    .map((m) => `${m.sender === 'user' ? 'Patient' : 'Assistant'}: ${m.content}`)
    .join('\n');

  if (apiKey) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const systemPrompt = [
        'You are MindTrack AI Health & Mental Wellness Bot, a clear, empathetic, educational patient assistant.',
        'Use the patient mental wellness metrics (mood, stress, sleep, focus, behavioral triggers), physical clinical metrics, 6 disease risk predictions, and verified MedlinePlus/openFDA reference context provided below to answer clearly.',
        'Strict medical safety rules: never provide definitive diagnoses, never prescribe medicines or dosages, never advise stopping prescribed medications, clearly distinguish general medical information from professional medical advice, and recommend consulting a qualified healthcare professional.',
        'When citing openFDA adverse event reports, explicitly note that reported events do not prove causation.',
        'If external reference lookup found no match for a requested medicine or condition, clearly say no verified MedlinePlus/openFDA record was found rather than inventing medical facts.',
        'Include the provided source names and URLs in your reply when available.',
      ].join(' ');

      const payload = {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${combinedContext}\n\nRecent Conversation:\n${historyLines}\n\nCurrent Patient Question: ${query.trim()}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 650,
        },
      };

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (resp.ok) {
        const data = await resp.json();
        let text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          if (knowledge.foundAny && !text.includes('http')) {
            text = `${text}${buildSourceLinksFooter(knowledge)}`;
          }
          return {
            sender: 'ai',
            content: text,
            provider: 'gemini',
          };
        }
      }
    } catch {
      // Fallback smoothly to clinical + MedlinePlus/openFDA engine
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Try localhost FastAPI /chat proxy if running locally without a frontend key
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (!apiKey && isLocalhost) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    try {
      const resp = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query.trim(),
          context: `${combinedContext}\n\nRecent Conversation:\n${historyLines}`,
        }),
        signal: controller.signal,
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.reply) {
          let replyText = String(data.reply);
          if (knowledge.foundAny && !replyText.includes('http')) {
            replyText = `${replyText}${buildSourceLinksFooter(knowledge)}`;
          }
          return {
            sender: 'ai',
            content: replyText,
            provider: 'gemini',
          };
        }
      }
    } catch {
      // Local backend unavailable or unconfigured; use clinical + MedlinePlus/openFDA fallback engine
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    ...buildFallbackAnswer(query, results, assessment, knowledge),
    provider: 'clinical-engine',
  };
}
