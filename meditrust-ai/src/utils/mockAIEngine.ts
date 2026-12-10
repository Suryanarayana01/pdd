import type { AssessmentData, PredictionResults, RiskPrediction } from '../context/HealthContext';

export type DiseaseKey =
  | 'diabetes'
  | 'hypertension'
  | 'heartDisease'
  | 'stroke'
  | 'kidneyDisease'
  | 'respiratory';

export interface DiseaseEntry {
  key: DiseaseKey;
  title: string;
  shortTitle: string;
  prediction: RiskPrediction;
  tone: 'teal' | 'amber' | 'rose' | 'indigo' | 'emerald' | 'sky';
}

const parseBP = (bp: string) => {
  const [sys, dia] = bp.split('/').map(Number);
  return { sys: sys || 120, dia: dia || 80 };
};

const getRiskLevel = (percentage: number): 'Low' | 'Medium' | 'High' => {
  if (percentage < 30) return 'Low';
  if (percentage < 70) return 'Medium';
  return 'High';
};

const computeSharedWeights = (data: AssessmentData) => {
  const age = Number(data.age) || 30;
  const heightCm = Number(data.height) || 170;
  const weightKg = Number(data.weight) || 70;
  const bmi = heightCm > 0 ? Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1)) : 22;
  const { sys: sysBP } = parseBP(data.bloodPressure);
  const bloodSugar = Number(data.bloodSugar) || 90;

  const ageWeight = age > 50 ? 15 : age > 40 ? 10 : 5;
  const bmiWeight = bmi > 30 ? 20 : bmi > 25 ? 10 : 0;
  const sysBPWeight = sysBP > 140 ? 25 : sysBP > 130 ? 15 : 0;
  const sugarWeight = bloodSugar > 125 ? 30 : bloodSugar > 100 ? 15 : 0;

  let smokingWeight: number;
  if (data.smokingStatus === 'Current') {
    smokingWeight = 20;
  } else if (data.smokingStatus === 'Former') {
    smokingWeight = 10;
  } else {
    smokingWeight = -5;
  }

  let exerciseWeight: number;
  if (data.exerciseFrequency === 'Never') {
    exerciseWeight = 15;
  } else if (data.exerciseFrequency === 'Rarely') {
    exerciseWeight = 10;
  } else if (data.exerciseFrequency === 'Weekly') {
    exerciseWeight = -5;
  } else if (data.exerciseFrequency === '3–5 times per week' || data.exerciseFrequency === '3-5 times per week') {
    exerciseWeight = -15;
  } else if (data.exerciseFrequency === 'Daily') {
    exerciseWeight = -20;
  } else {
    exerciseWeight = 0;
  }

  return { age, bmi, sysBP, bloodSugar, ageWeight, bmiWeight, sysBPWeight, sugarWeight, smokingWeight, exerciseWeight };
};

export const computeExtendedPredictions = (data: AssessmentData): {
  stroke: RiskPrediction;
  kidneyDisease: RiskPrediction;
  respiratory: RiskPrediction;
} => {
  const { sysBP, bloodSugar, ageWeight, bmiWeight, sysBPWeight, sugarWeight, smokingWeight, exerciseWeight } =
    computeSharedWeights(data);

  // 4. Stroke Risk (Cerebrovascular clinical rule-based estimate)
  const neuroSymptoms = data.symptoms.filter((s) =>
    ['Dizziness', 'Tingling or Numbness', 'Blurred Vision', 'Headache'].includes(s),
  );
  const neuroWeight = neuroSymptoms.length > 0 ? 15 : 0;
  const strokeRisk = Math.max(
    5,
    Math.min(95, 5 + ageWeight + sysBPWeight + smokingWeight + Math.round(sugarWeight / 2) + exerciseWeight + neuroWeight),
  );
  const stroke: RiskPrediction = {
    riskPercentage: strokeRisk,
    riskLevel: getRiskLevel(strokeRisk),
    confidenceScore: 0,
    primaryInsight:
      strokeRisk > 50
        ? 'Elevated blood pressure and neuro-vascular risk factors warrant preventive clinical monitoring.'
        : 'Cerebrovascular risk indicators appear stable at current vital readings.',
    recommendation:
      strokeRisk > 50
        ? 'Control systolic pressure consistently, stop any tobacco exposure, and consult a physician if dizziness or numbness occurs.'
        : 'Stay physically active, keep blood pressure below 120/80 mmHg, and maintain hydration.',
    contributingFactors: [
      { name: 'Blood Pressure', weight: sysBPWeight, color: '#6366f1', description: `Systolic BP of ${sysBP} mmHg is the primary cerebrovascular stress driver.` },
      { name: 'Smoking Status', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) influences arterial stiffness and clotting risk.` },
      { name: 'Neurological Symptoms', weight: neuroWeight, color: '#0ea5e9', description: neuroSymptoms.length > 0 ? `Reported symptoms (${neuroSymptoms.join(', ')}) raised vascular screening attention.` : 'No acute neuro-vascular symptoms reported.' },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise habit (${data.exerciseFrequency}) supports healthy cerebral circulation.` },
    ],
  };

  // 5. Kidney Disease Risk (Renal metabolic-vascular estimate)
  const renalSymptoms = data.symptoms.filter((s) =>
    ['Frequent Urination', 'Swelling in Legs or Ankles', 'Fatigue', 'Nausea'].includes(s),
  );
  const renalWeight = renalSymptoms.length > 0 ? 15 : 0;
  const kidneyRisk = Math.max(
    5,
    Math.min(95, 5 + Math.round(ageWeight * 0.8) + Math.round(bmiWeight * 0.5) + sysBPWeight + sugarWeight + renalWeight),
  );
  const kidneyDisease: RiskPrediction = {
    riskPercentage: kidneyRisk,
    riskLevel: getRiskLevel(kidneyRisk),
    confidenceScore: 0,
    primaryInsight:
      kidneyRisk > 50
        ? 'Combined glycemic and arterial pressure load can increase renal filtration stress.'
        : 'Metabolic and blood pressure burden on renal filtration remains low.',
    recommendation:
      kidneyRisk > 50
        ? 'Request a basic metabolic panel (creatinine/eGFR) and urine albumin check, stay hydrated, and control sugar & BP.'
        : 'Maintain healthy hydration, avoid unnecessary NSAID painkiller overuse, and keep balanced BP/glucose.',
    contributingFactors: [
      { name: 'Blood Sugar', weight: sugarWeight, color: '#f43f5e', description: `Fasting glucose of ${bloodSugar} mg/dL directly affects kidney microvascular load.` },
      { name: 'Blood Pressure', weight: sysBPWeight, color: '#10b981', description: `Systolic pressure of ${sysBP} mmHg impacts renal glomerular filtration.` },
      { name: 'Renal Symptoms', weight: renalWeight, color: '#0ea5e9', description: renalSymptoms.length > 0 ? `Reported indicators (${renalSymptoms.join(', ')}) add screening weight.` : 'No renal warning symptoms reported.' },
    ],
  };

  // 6. Respiratory Illness Risk (Pulmonary clinical rule-based estimate)
  const respSymptoms = data.symptoms.filter((s) =>
    ['Shortness of Breath', 'Persistent Cough', 'Sore Throat', 'Fever', 'Chest Pain'].includes(s),
  );
  const respSymptomWeight = respSymptoms.length > 0 ? Math.min(25, respSymptoms.length * 10) : 0;
  const respiratoryRisk = Math.max(
    5,
    Math.min(95, 10 + Math.round(ageWeight * 0.5) + smokingWeight + exerciseWeight + respSymptomWeight),
  );
  const respiratory: RiskPrediction = {
    riskPercentage: respiratoryRisk,
    riskLevel: getRiskLevel(respiratoryRisk),
    confidenceScore: 0,
    primaryInsight:
      respiratoryRisk > 50
        ? 'Respiratory symptom flags or airway irritants indicate elevated pulmonary risk.'
        : 'Airway and cardiopulmonary activity indicators look stable.',
    recommendation:
      respiratoryRisk > 50
        ? 'Avoid smoke or dust irritants, monitor oxygen saturation/breathing comfort, and consult a physician if coughing or breathlessness persists.'
        : 'Continue aerobic conditioning and clean-air habits to preserve strong lung capacity.',
    contributingFactors: [
      { name: 'Airway Symptoms', weight: respSymptomWeight, color: '#0ea5e9', description: respSymptoms.length > 0 ? `Active symptoms (${respSymptoms.join(', ')}) elevated airway screening.` : 'No acute respiratory symptoms reported.' },
      { name: 'Smoking Exposure', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) directly affects bronchial airway health.` },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise frequency (${data.exerciseFrequency}) supports lung vital capacity.` },
    ],
  };

  return { stroke, kidneyDisease, respiratory };
};

export const generatePrediction = (data: AssessmentData): PredictionResults => {
  const { bmi, sysBP, bloodSugar, ageWeight, bmiWeight, sysBPWeight, sugarWeight, smokingWeight, exerciseWeight } =
    computeSharedWeights(data);

  // Symptom scoring across expanded multi-select symptom catalog
  const metabolicSymptoms = data.symptoms.filter((s) =>
    ['Frequent Urination', 'Excessive Thirst', 'Blurred Vision', 'Unexplained Weight Loss', 'Slow-Healing Wounds', 'Tingling or Numbness'].includes(s)
  );
  const vascularSymptoms = data.symptoms.filter((s) =>
    ['Headache', 'Blurred Vision', 'Dizziness', 'Chest Pain', 'Palpitations'].includes(s)
  );
  const cardiacSymptoms = data.symptoms.filter((s) =>
    ['Shortness of Breath', 'Chest Pain', 'Dizziness', 'Palpitations', 'Sweating or Cold Sweats', 'Swelling in Legs or Ankles'].includes(s)
  );

  const diabetesSymptomWeight = metabolicSymptoms.length > 0 ? 10 : 0;
  const htnSymptomWeight = vascularSymptoms.length > 0 ? 10 : 0;
  const heartSymptomWeight = cardiacSymptoms.length > 0 ? 15 : (data.symptoms.length > 0 ? 5 : 0);

  // 1. Diabetes Risk Calculation
  let diabetesRisk = 10 + ageWeight + bmiWeight + sugarWeight + exerciseWeight + diabetesSymptomWeight;
  diabetesRisk = Math.max(5, Math.min(95, diabetesRisk));
  const diabetesPrediction: RiskPrediction = {
    riskPercentage: diabetesRisk,
    riskLevel: getRiskLevel(diabetesRisk),
    confidenceScore: 73,
    primaryInsight: diabetesRisk > 50
      ? "Elevated blood sugar and BMI are primary drivers increasing metabolic strain."
      : "Fasting glucose and metabolic metrics are within normal ranges.",
    recommendation: diabetesRisk > 50
      ? "Monitor fasting blood sugar weekly, limit refined sugars, and target 30 minutes of daily aerobic exercise."
      : "Maintain a balanced, fiber-rich diet and continue regular physical activity.",
    contributingFactors: [
      { name: 'Blood Sugar', weight: sugarWeight, color: '#f43f5e', description: `Your fasting blood sugar of ${bloodSugar} mg/dL is a primary metabolic driver.` },
      { name: 'BMI', weight: bmiWeight, color: '#f59e0b', description: `Your calculated BMI is ${bmi.toFixed(1)} kg/m².` },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Your exercise frequency (${data.exerciseFrequency}) acts as a lifestyle modifier.` },
      ...(diabetesSymptomWeight > 0
        ? [{ name: 'Metabolic Symptoms', weight: diabetesSymptomWeight, color: '#0ea5e9', description: `Reported symptoms (${metabolicSymptoms.join(', ')}) correlate with glycemic variation.` }]
        : [])
    ]
  };

  // 2. Hypertension Risk Calculation
  let htnRisk = 15 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + exerciseWeight + htnSymptomWeight;
  htnRisk = Math.max(5, Math.min(95, htnRisk));
  const htnPrediction: RiskPrediction = {
    riskPercentage: htnRisk,
    riskLevel: getRiskLevel(htnRisk),
    confidenceScore: 74,
    primaryInsight: htnRisk > 50
      ? "Elevated systolic pressure combined with lifestyle factors elevates arterial stress."
      : "Blood pressure reading is well within normal clinical limits.",
    recommendation: htnRisk > 50
      ? "Reduce dietary sodium (<2,000 mg/day), monitor blood pressure twice weekly, and practice stress-reduction routines."
      : "Keep up regular cardiovascular exercise and maintain a balanced low-sodium diet.",
    contributingFactors: [
      { name: 'Blood Pressure', weight: sysBPWeight, color: '#f43f5e', description: `Your systolic reading of ${sysBP} mmHg is a key arterial pressure indicator.` },
      { name: 'Age', weight: ageWeight, color: '#94a3b8', description: `Arterial compliance typically changes with chronological age.` },
      { name: 'Smoking', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) directly impacts blood vessel elasticity.` },
      ...(htnSymptomWeight > 0
        ? [{ name: 'Vascular Symptoms', weight: htnSymptomWeight, color: '#0ea5e9', description: `Reported symptoms (${vascularSymptoms.join(', ')}) can reflect blood pressure strain.` }]
        : [])
    ]
  };

  // 3. Heart Disease Risk Calculation
  let heartRisk = 5 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + Math.round(sugarWeight / 2) + exerciseWeight + heartSymptomWeight;
  heartRisk = Math.max(5, Math.min(95, heartRisk));
  const heartPrediction: RiskPrediction = {
    riskPercentage: heartRisk,
    riskLevel: getRiskLevel(heartRisk),
    confidenceScore: 69,
    primaryInsight: heartRisk > 50
      ? "Multiple compounding cardiovascular factors detected. Clinical consultation recommended."
      : "Overall cardiovascular profile shows stable vital indicators.",
    recommendation: heartRisk > 50
      ? "Schedule a clinical ECG and lipid profile checkup, avoid tobacco, and consult a healthcare professional."
      : "Maintain a heart-healthy diet, regular walking or cardio, and manage stress.",
    contributingFactors: [
      { name: 'Blood Pressure', weight: sysBPWeight, color: '#f43f5e', description: `Elevated systolic pressure places additional workload on heart muscles.` },
      { name: 'Reported Symptoms', weight: heartSymptomWeight, color: '#0ea5e9', description: data.symptoms.length > 0 ? `Somatic symptoms (${data.symptoms.join(', ')}) influence cardiovascular scoring.` : "No acute cardiac symptoms reported." },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Consistent physical activity supports myocardial strength and blood circulation.` },
      { name: 'Smoking Status', weight: smokingWeight, color: '#f59e0b', description: `Nicotine and tobacco exposure create significant arterial risk.` }
    ]
  };

  const extended = computeExtendedPredictions(data);

  return {
    diabetes: diabetesPrediction,
    hypertension: htnPrediction,
    heartDisease: heartPrediction,
    stroke: extended.stroke,
    kidneyDisease: extended.kidneyDisease,
    respiratory: extended.respiratory,
    dateGenerated: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  };
};

const EMPTY_ASSESSMENT: AssessmentData = {
  age: '30',
  gender: 'Other',
  height: '170',
  weight: '70',
  bloodPressure: '120/80',
  bloodSugar: '90',
  heartRate: '72',
  smokingStatus: 'Never',
  exerciseFrequency: 'Weekly',
  symptoms: []
};

export const withExtendedPredictions = (
  results: PredictionResults,
  assessment?: AssessmentData | null,
): PredictionResults => {
  if (results.stroke && results.kidneyDisease && results.respiratory) {
    return results;
  }
  const extended = computeExtendedPredictions(assessment || EMPTY_ASSESSMENT);
  return {
    ...results,
    stroke: results.stroke || extended.stroke,
    kidneyDisease: results.kidneyDisease || extended.kidneyDisease,
    respiratory: results.respiratory || extended.respiratory,
  };
};

export const getAllDiseaseEntries = (
  results: PredictionResults,
  assessment?: AssessmentData | null,
): DiseaseEntry[] => {
  const full = withExtendedPredictions(results, assessment);
  return [
    { key: 'diabetes', title: 'Diabetes Risk', shortTitle: 'Diabetes', prediction: full.diabetes, tone: 'teal' },
    { key: 'hypertension', title: 'Hypertension Risk', shortTitle: 'Hypertension', prediction: full.hypertension, tone: 'amber' },
    { key: 'heartDisease', title: 'Heart Disease Risk', shortTitle: 'Heart Disease', prediction: full.heartDisease, tone: 'rose' },
    { key: 'stroke', title: 'Stroke Risk', shortTitle: 'Stroke', prediction: full.stroke!, tone: 'indigo' },
    { key: 'kidneyDisease', title: 'Kidney Disease Risk', shortTitle: 'Kidney Disease', prediction: full.kidneyDisease!, tone: 'emerald' },
    { key: 'respiratory', title: 'Respiratory Illness Risk', shortTitle: 'Respiratory', prediction: full.respiratory!, tone: 'sky' },
  ];
};
