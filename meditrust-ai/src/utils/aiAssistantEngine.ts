import type { AssessmentData, PredictionResults, RiskPrediction } from '../context/HealthContext';
import { getAllDiseaseEntries } from './mockAIEngine';

export interface BotMessage {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  isEmergency?: boolean;
  timestamp: string;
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
      'What can MediTrust AI Bot help me with?',
      'What are normal blood pressure and fasting sugar ranges?',
      'How is my Health Score calculated?',
      'What are signs of a medical emergency?',
    ];
  }

  return [
    'Explain my overall prediction results',
    `Why is my diabetes risk ${results.diabetes.riskLevel.toLowerCase()}?`,
    'What does my heart disease risk mean?',
    'How can I lower my blood pressure risk?',
    'Give me diet and exercise tips for my vitals',
    'What are signs of a medical emergency?',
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
        ? `Hello! I am your MediTrust AI Health Assistant. I have your latest risk predictions ready (Diabetes ${results.diabetes.riskPercentage}%, Hypertension ${results.hypertension.riskPercentage}%, Heart Disease ${results.heartDisease.riskPercentage}%). Ask me about any condition, your contributing factors, or lifestyle recommendations.`
        : 'Hello! I am your MediTrust AI Health Assistant. I can explain Diabetes, Hypertension, and Heart Disease risk factors, normal clinical vital ranges, and lifestyle habits. Complete a New Assessment anytime so I can personalize answers using your own vitals.',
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

  if (q.includes('how is') || q.includes('health score') || q.includes('calculated')) {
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
      'I can answer questions about your health profile and predictions. Try asking:',
      '• "Explain my overall prediction results"',
      '• "Why is my diabetes risk at its current level?"',
      '• "What does my heart disease risk mean?"',
      '• "How can I lower my blood pressure risk?"',
      '• "Give me diet and exercise tips for my vitals"',
      '',
      'Remember: this assistant provides informational educational guidance and does not replace a licensed physician.',
    ].join('\n'),
  };
}
