import type { AssessmentData, PredictionResults, RiskPrediction } from '../context/HealthContext';
import {
  buildVitalInterpretations,
  computeBmi,
  evaluateEmergencyRedFlags,
  evaluateMentalWellness,
  EXPERIMENTAL_ML_BENCHMARKS,
  parseBloodPressureSafe,
  toOptionalNumber,
} from './clinicalEvaluation';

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

const getRiskLevel = (percentage: number): 'Low' | 'Medium' | 'High' => {
  if (percentage < 30) return 'Low';
  if (percentage < 70) return 'Medium';
  return 'High';
};

const clampScore = (val: number): number => Math.max(5, Math.min(95, Math.round(val)));

const hasText = (val?: string | null): boolean => Boolean(val && val.trim().length > 0);

const computeSharedWeights = (data: AssessmentData) => {
  const age = toOptionalNumber(data.age);
  const bmi = computeBmi(data.height, data.weight);
  const bp = parseBloodPressureSafe(data.bloodPressure);
  const sysBP = bp.sys;
  const diaBP = bp.dia;
  const bloodSugar = toOptionalNumber(data.bloodSugar);
  const isRandomGlucose = data.glucoseType === 'Random';

  const ageWeight = age === null ? 0 : age > 60 ? 20 : age > 50 ? 15 : age > 40 ? 10 : 5;
  const bmiWeight = bmi === null ? 0 : bmi >= 30 ? 20 : bmi >= 25 ? 10 : 0;

  let bpWeight = 0;
  if (sysBP !== null && diaBP !== null) {
    if (sysBP >= 140 || diaBP >= 90) bpWeight = 25;
    else if (sysBP >= 130 || diaBP >= 80) bpWeight = 15;
    else if (sysBP >= 120) bpWeight = 5;
  }

  let sugarWeight = 0;
  if (bloodSugar !== null) {
    if (isRandomGlucose) {
      sugarWeight = bloodSugar >= 200 ? 30 : bloodSugar >= 140 ? 15 : 0;
    } else {
      sugarWeight = bloodSugar >= 126 ? 30 : bloodSugar >= 100 ? 15 : 0;
    }
  }

  let smokingWeight: number;
  if (data.smokingStatus === 'Current') smokingWeight = 20;
  else if (data.smokingStatus === 'Former') smokingWeight = 10;
  else smokingWeight = -5;

  let exerciseWeight = 0;
  if (data.exerciseFrequency === 'Never') exerciseWeight = 15;
  else if (data.exerciseFrequency === 'Rarely') exerciseWeight = 10;
  else if (data.exerciseFrequency === 'Weekly') exerciseWeight = -5;
  else if (data.exerciseFrequency === '3–5 times per week' || data.exerciseFrequency === '3-5 times per week') exerciseWeight = -15;
  else if (data.exerciseFrequency === 'Daily') exerciseWeight = -20;

  return {
    age,
    bmi,
    sysBP,
    diaBP,
    bpValid: bp.valid,
    bloodSugar,
    isRandomGlucose,
    ageWeight,
    bmiWeight,
    bpWeight,
    sugarWeight,
    smokingWeight,
    exerciseWeight,
  };
};

export const computeExtendedPredictions = (
  data: AssessmentData,
): {
  stroke: RiskPrediction;
  kidneyDisease: RiskPrediction;
  respiratory: RiskPrediction;
} => {
  const {
    sysBP,
    diaBP,
    bloodSugar,
    ageWeight,
    bmiWeight,
    bpWeight,
    sugarWeight,
    smokingWeight,
    exerciseWeight,
  } = computeSharedWeights(data);

  const creat = toOptionalNumber(data.serumCreatinine);
  const egfr = toOptionalNumber(data.egfr);
  const uacr = toOptionalNumber(data.uacr);
  const spo2 = toOptionalNumber(data.spo2);
  const famText = (data.familyHistory || '').toLowerCase();
  const prevMedText = (data.previousMedicalHistory || '').toLowerCase();
  const respHist = (data.respiratoryHistory || '').trim();

  // 4. Stroke Risk (Rule-Based Screening Score)
  const neuroSymptoms = data.symptoms.filter((s) =>
    ['Dizziness', 'Tingling or Numbness', 'Blurred Vision', 'Headache'].includes(s),
  );
  const neuroWeight = neuroSymptoms.length > 0 ? 15 : 0;
  const afibWeight = data.atrialFibrillationHistory ? 25 : 0;
  const priorStrokeWeight = data.strokeTiaHistory ? 28 : 0;
  const strokeMissing: string[] = [];
  if (data.atrialFibrillationHistory === undefined) strokeMissing.push('Atrial Fibrillation History');
  if (data.strokeTiaHistory === undefined) strokeMissing.push('Previous Stroke / TIA History');

  const strokeScore = clampScore(
    5 + ageWeight + bpWeight + smokingWeight + Math.round(sugarWeight / 2) + exerciseWeight + neuroWeight + afibWeight + priorStrokeWeight,
  );

  const stroke: RiskPrediction = {
    riskPercentage: strokeScore,
    riskLevel: getRiskLevel(strokeScore),
    confidenceScore: 0,
    predictionMethod: 'Rule-Based Screening Score',
    isExperimental: true,
    missingMeasurements: strokeMissing,
    clinicalLimitations: 'Heuristic cerebrovascular screening score; does not replace CHA2DS2-VASc, carotid imaging, or emergency FAST exam.',
    primaryInsight:
      data.strokeTiaHistory || data.atrialFibrillationHistory
        ? 'Prior stroke/TIA or atrial fibrillation history elevates cerebrovascular screening priority.'
        : strokeScore > 50
          ? 'Elevated blood pressure and vascular risk markers warrant preventive clinical follow-up.'
          : 'Baseline cerebrovascular screening markers are within lower thresholds.',
    recommendation:
      strokeScore > 50
        ? 'Maintain systolic blood pressure < 130/80 mmHg, avoid tobacco, and seek emergency care (112) immediately if sudden facial droop, arm weakness, or speech slurring occurs.'
        : 'Keep blood pressure balanced, stay physically active, and report any transient numbness or vision changes promptly.',
    contributingFactors: [
      {
        name: 'Blood Pressure',
        weight: bpWeight,
        color: '#6366f1',
        description: sysBP !== null && diaBP !== null ? `BP reading ${sysBP}/${diaBP} mmHg contributes vascular stress.` : 'Blood pressure reading missing.',
      },
      { name: 'Smoking Status', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) impacts arterial clotting risk.` },
      ...(afibWeight > 0 ? [{ name: 'Atrial Fibrillation History', weight: afibWeight, color: '#f43f5e', description: 'History of atrial fibrillation increases thromboembolic stroke risk.' }] : []),
      ...(priorStrokeWeight > 0 ? [{ name: 'Prior Stroke / TIA', weight: priorStrokeWeight, color: '#dc2626', description: 'Prior cerebrovascular event increases recurrent stroke risk.' }] : []),
      { name: 'Neurological Symptoms', weight: neuroWeight, color: '#0ea5e9', description: neuroSymptoms.length > 0 ? `Reported symptoms (${neuroSymptoms.join(', ')}) add screening attention.` : 'No acute neuro-vascular symptoms reported.' },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise habit (${data.exerciseFrequency}) acts as a lifestyle modifier.` },
    ],
  };

  // 5. Kidney Disease Risk (Clinical Guideline Estimate — refuses false precision without labs)
  const renalSymptoms = data.symptoms.filter((s) =>
    ['Frequent Urination', 'Swelling in Legs or Ankles', 'Fatigue', 'Nausea'].includes(s),
  );
  const renalMissing: string[] = [];
  if (creat === null) renalMissing.push('Serum Creatinine (mg/dL)');
  if (egfr === null) renalMissing.push('eGFR (mL/min/1.73m²)');
  if (uacr === null) renalMissing.push('Urine Albumin-to-Creatinine Ratio (UACR mg/g)');
  const insufficientRenalLabs = creat === null && egfr === null && uacr === null;

  let egfrWeight = 0;
  if (egfr !== null) {
    if (egfr < 45) egfrWeight = 40;
    else if (egfr < 60) egfrWeight = 30;
    else if (egfr < 90) egfrWeight = 10;
    else egfrWeight = -10;
  }
  let uacrWeight = 0;
  if (uacr !== null) {
    if (uacr >= 300) uacrWeight = 30;
    else if (uacr >= 30) uacrWeight = 18;
    else uacrWeight = -5;
  }
  const creatWeight = creat !== null ? (creat > 1.5 ? 25 : creat > 1.2 ? 12 : -5) : 0;
  const renalSymptomWeight = renalSymptoms.length > 0 ? 10 : 0;
  const hxKidneyWeight = prevMedText.includes('kidney') || prevMedText.includes('renal') ? 20 : 0;

  const kidneyScore = clampScore(
    5 + Math.round(ageWeight * 0.7) + Math.round(bmiWeight * 0.3) + bpWeight + sugarWeight + egfrWeight + uacrWeight + creatWeight + hxKidneyWeight + renalSymptomWeight,
  );

  const kidneyDisease: RiskPrediction = {
    riskPercentage: kidneyScore,
    riskLevel: getRiskLevel(kidneyScore),
    confidenceScore: 0,
    predictionMethod: 'Clinical Guideline Estimate',
    isExperimental: true,
    insufficientDataForReliableScreening: insufficientRenalLabs,
    missingMeasurements: renalMissing,
    clinicalLimitations:
      'KDIGO Chronic Kidney Disease screening requires Serum Creatinine / eGFR and Urine Albumin-to-Creatinine Ratio (UACR). BMI and symptoms alone cannot reliably screen for kidney disease.',
    primaryInsight: insufficientRenalLabs
      ? 'Serum Creatinine, eGFR, and UACR are missing — reliable kidney disease screening cannot be performed from BMI, vitals, and symptoms alone.'
      : 'Renal screening combined provided kidney biomarkers (creatinine/eGFR/UACR) with blood pressure and glycemic burden.',
    recommendation: insufficientRenalLabs
      ? 'Ask your clinician for Serum Creatinine, eGFR, and Urine Albumin-to-Creatinine Ratio (UACR) labs before interpreting kidney risk, maintain hydration, and control BP & glucose.'
      : 'Review eGFR and UACR results with your physician, keep BP < 130/80 mmHg, and avoid unprescribed frequent NSAID painkillers.',
    contributingFactors: [
      ...(egfr !== null ? [{ name: 'eGFR', weight: egfrWeight, color: '#0d9488', description: `Provided eGFR of ${egfr} mL/min/1.73m² is a primary KDIGO filtration marker.` }] : []),
      ...(uacr !== null ? [{ name: 'UACR (Albuminuria)', weight: uacrWeight, color: '#f59e0b', description: `Provided UACR of ${uacr} mg/g evaluates glomerular protein leakage.` }] : []),
      ...(creat !== null ? [{ name: 'Serum Creatinine', weight: creatWeight, color: '#f43f5e', description: `Serum creatinine of ${creat} mg/dL informs renal clearance.` }] : []),
      { name: 'Blood Sugar', weight: sugarWeight, color: '#f43f5e', description: bloodSugar !== null ? `Glucose (${bloodSugar} mg/dL) affects renal microvascular load.` : 'Glucose reading missing.' },
      { name: 'Blood Pressure', weight: bpWeight, color: '#10b981', description: sysBP !== null ? `BP (${sysBP}/${diaBP} mmHg) affects glomerular pressure.` : 'BP missing.' },
      { name: 'Renal Symptoms', weight: renalSymptomWeight, color: '#0ea5e9', description: renalSymptoms.length > 0 ? `Reported indicators (${renalSymptoms.join(', ')}) add screening attention.` : 'No renal symptoms reported.' },
    ],
  };

  // 6. Respiratory Illness Risk (Rule-Based Screening Score)
  const respSymptoms = data.symptoms.filter((s) =>
    ['Shortness of Breath', 'Persistent Cough', 'Sore Throat', 'Fever', 'Chest Pain'].includes(s),
  );
  const respMissing: string[] = [];
  if (spo2 === null) respMissing.push('Oxygen Saturation (SpO2 %)');
  if (!respHist) respMissing.push('Asthma / COPD / Respiratory History');

  let spo2Weight = 0;
  if (spo2 !== null) {
    if (spo2 < 90) spo2Weight = 40;
    else if (spo2 < 95) spo2Weight = 20;
    else spo2Weight = -5;
  }
  const respHistoryWeight = respHist ? 20 : 0;
  const respSymptomWeight = respSymptoms.length > 0 ? Math.min(25, respSymptoms.length * 10) : 0;
  const respScore = clampScore(
    8 + Math.round(ageWeight * 0.4) + smokingWeight + exerciseWeight + spo2Weight + respHistoryWeight + respSymptomWeight,
  );

  const respiratory: RiskPrediction = {
    riskPercentage: respScore,
    riskLevel: getRiskLevel(respScore),
    confidenceScore: 0,
    predictionMethod: 'Rule-Based Screening Score',
    isExperimental: true,
    insufficientDataForReliableScreening: spo2 === null && !respHist,
    missingMeasurements: respMissing,
    clinicalLimitations: 'Respiratory illness cannot be diagnosed from symptoms or SpO2 alone; clinical auscultation, pulse oximetry trends, and spirometry are required.',
    primaryInsight:
      spo2 !== null && spo2 < 92
        ? `Low SpO2 (${spo2}%) alongside respiratory indicators warrants urgent medical evaluation.`
        : respScore > 50
          ? 'Smoking exposure, airway symptoms, or respiratory history elevated screening priority.'
          : 'Current airway symptoms and activity markers appear stable.',
    recommendation:
      spo2 !== null && spo2 < 92
        ? 'Seek prompt medical attention (call 112 if severely short of breath).'
        : 'Avoid tobacco smoke and airborne irritants, monitor SpO2 when symptomatic, and consult a physician if coughing or breathlessness persists.',
    contributingFactors: [
      ...(spo2 !== null ? [{ name: 'Oxygen Saturation (SpO2)', weight: spo2Weight, color: '#0284c7', description: `Measured SpO2 is ${spo2}% (typical adult norm 95–100%).` }] : []),
      ...(respHist ? [{ name: 'Respiratory History', weight: respHistoryWeight, color: '#f59e0b', description: `Reported history (${respHist}) increases baseline pulmonary sensitivity.` }] : []),
      { name: 'Airway Symptoms', weight: respSymptomWeight, color: '#0ea5e9', description: respSymptoms.length > 0 ? `Active symptoms (${respSymptoms.join(', ')}) add airway screening points.` : 'No acute respiratory symptoms reported.' },
      { name: 'Smoking Exposure', weight: smokingWeight, color: '#f43f5e', description: `Smoking status (${data.smokingStatus}) affects bronchial health.` },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise frequency (${data.exerciseFrequency}) supports cardiopulmonary reserve.` },
    ],
  };

  // Optional family-history cue check kept lint-clean
  void famText;

  return { stroke, kidneyDisease, respiratory };
};

export const generatePrediction = (data: AssessmentData): PredictionResults => {
  const {
    age,
    bmi,
    sysBP,
    diaBP,
    bloodSugar,
    isRandomGlucose,
    ageWeight,
    bmiWeight,
    bpWeight,
    sugarWeight,
    smokingWeight,
    exerciseWeight,
  } = computeSharedWeights(data);

  const hba1c = toOptionalNumber(data.hba1c);
  const totalChol = toOptionalNumber(data.totalCholesterol);
  const hdl = toOptionalNumber(data.hdlCholesterol);
  const ldl = toOptionalNumber(data.ldlCholesterol);
  const famText = (data.familyHistory || '').toLowerCase();
  const prevMedText = (data.previousMedicalHistory || '').toLowerCase();

  const metabolicSymptoms = data.symptoms.filter((s) =>
    ['Frequent Urination', 'Excessive Thirst', 'Blurred Vision', 'Unexplained Weight Loss', 'Slow-Healing Wounds', 'Tingling or Numbness'].includes(s),
  );
  const vascularSymptoms = data.symptoms.filter((s) =>
    ['Headache', 'Blurred Vision', 'Dizziness', 'Chest Pain', 'Palpitations'].includes(s),
  );
  const cardiacSymptoms = data.symptoms.filter((s) =>
    ['Shortness of Breath', 'Chest Pain', 'Dizziness', 'Palpitations', 'Sweating or Cold Sweats', 'Swelling in Legs or Ankles'].includes(s),
  );

  // 1. Diabetes Screening Score
  const hba1cWeight = hba1c === null ? 0 : hba1c >= 6.5 ? 30 : hba1c >= 5.7 ? 15 : -8;
  const famDiabetesWeight = famText.includes('diabetes') ? 10 : 0;
  const hxDiabetesWeight = prevMedText.includes('diabetes') || prevMedText.includes('prediabetes') ? 20 : 0;
  const diabetesSymptomWeight = metabolicSymptoms.length > 0 ? 10 : 0;
  const diabetesRisk = clampScore(
    10 + ageWeight + bmiWeight + sugarWeight + hba1cWeight + famDiabetesWeight + hxDiabetesWeight + exerciseWeight + diabetesSymptomWeight,
  );

  const dbMissing: string[] = [];
  if (hba1c === null) dbMissing.push('HbA1c (%)');
  if (!hasText(data.familyHistory)) dbMissing.push('Family History');
  if (!hasText(data.previousMedicalHistory)) dbMissing.push('Previous Medical History');

  const diabetesPrediction: RiskPrediction = {
    riskPercentage: diabetesRisk,
    riskLevel: getRiskLevel(diabetesRisk),
    confidenceScore: 0,
    predictionMethod: 'Rule-Based Screening Score',
    isExperimental: true,
    validationMetrics: EXPERIMENTAL_ML_BENCHMARKS.diabetes,
    missingMeasurements: dbMissing,
    clinicalLimitations:
      'Client screening score based on clinical thresholds (or run FastAPI backend for Experimental Calibrated Random Forest + TreeSHAP). Single glucose reading cannot diagnose diabetes.',
    primaryInsight:
      diabetesRisk >= 50
        ? 'Glycemic, BMI, or metabolic risk factors are elevated; confirmatory lab HbA1c / repeat fasting plasma glucose is recommended.'
        : 'Submitted glucose and metabolic lifestyle metrics are within lower screening thresholds.',
    recommendation:
      diabetesRisk >= 50
        ? 'Schedule a physician review with confirmatory HbA1c and repeat fasting glucose, limit refined carbohydrates, and target 150 min/week aerobic activity.'
        : 'Continue balanced fiber-rich nutrition, regular activity, and periodic fasting glucose / HbA1c screening.',
    contributingFactors: [
      {
        name: isRandomGlucose ? 'Random Blood Sugar' : 'Fasting Blood Sugar',
        weight: sugarWeight,
        color: '#f43f5e',
        description: bloodSugar !== null ? `${data.glucoseType || 'Fasting'} glucose of ${bloodSugar} mg/dL.` : 'Glucose reading missing.',
      },
      ...(hba1c !== null ? [{ name: 'HbA1c', weight: hba1cWeight, color: '#e11d48', description: `HbA1c of ${hba1c.toFixed(1)}% reflects 3-month average glycemia.` }] : []),
      { name: 'BMI', weight: bmiWeight, color: '#f59e0b', description: bmi !== null ? `Calculated BMI is ${bmi.toFixed(1)} kg/m².` : 'Height/weight missing for BMI.' },
      ...(famDiabetesWeight > 0 ? [{ name: 'Family History', weight: famDiabetesWeight, color: '#8b5cf6', description: 'Reported family history of diabetes increases baseline predisposition.' }] : []),
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise frequency (${data.exerciseFrequency}) modifies insulin sensitivity.` },
      ...(diabetesSymptomWeight > 0 ? [{ name: 'Metabolic Symptoms', weight: diabetesSymptomWeight, color: '#0ea5e9', description: `Reported symptoms (${metabolicSymptoms.join(', ')}) warrant glycemic evaluation.` }] : []),
    ],
  };

  // 2. Hypertension Screening Score
  const famHtnWeight = famText.includes('hypertension') || famText.includes('blood pressure') ? 10 : 0;
  const hxHtnWeight = prevMedText.includes('hypertension') || prevMedText.includes('high bp') ? 15 : 0;
  const htnSymptomWeight = vascularSymptoms.length > 0 ? 10 : 0;
  const htnRisk = clampScore(
    12 + ageWeight + bmiWeight + bpWeight + smokingWeight + famHtnWeight + hxHtnWeight + exerciseWeight + htnSymptomWeight,
  );
  const htMissing: string[] = [];
  if (!hasText(data.familyHistory)) htMissing.push('Family History');
  if (!hasText(data.previousMedicalHistory)) htMissing.push('Prior BP History');

  const htnPrediction: RiskPrediction = {
    riskPercentage: htnRisk,
    riskLevel: getRiskLevel(htnRisk),
    confidenceScore: 0,
    predictionMethod: 'Rule-Based Screening Score',
    isExperimental: true,
    validationMetrics: EXPERIMENTAL_ML_BENCHMARKS.hypertension,
    missingMeasurements: htMissing,
    clinicalLimitations:
      'Client screening score based on ACC/AHA BP categories. Hypertension is never diagnosed from one reading—confirm with repeat measurements on separate days.',
    primaryInsight:
      htnRisk >= 50
        ? 'Blood pressure and/or vascular lifestyle modifiers are elevated; repeat standardized resting BP checks recommended.'
        : 'Current blood pressure and arterial lifestyle metrics lie within lower screening thresholds.',
    recommendation:
      htnRisk >= 50
        ? 'Take repeat resting BP readings over multiple days, reduce sodium below 2,000 mg/day, avoid tobacco, and review readings with a physician.'
        : 'Maintain low-sodium eating habits, regular aerobic movement, and routine annual BP checks.',
    contributingFactors: [
      { name: 'Blood Pressure (SYS/DIA)', weight: bpWeight, color: '#f43f5e', description: sysBP !== null ? `Reading of ${sysBP}/${diaBP} mmHg evaluated per ACC/AHA thresholds.` : 'Blood pressure missing/invalid.' },
      { name: 'Age', weight: ageWeight, color: '#94a3b8', description: age !== null ? `Age ${age} yrs modulates baseline arterial compliance.` : 'Age missing.' },
      { name: 'Smoking', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) influences vascular tone.` },
      ...(famHtnWeight > 0 ? [{ name: 'Family History', weight: famHtnWeight, color: '#8b5cf6', description: 'Family history of hypertension adds predisposition weight.' }] : []),
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise habit (${data.exerciseFrequency}) supports vascular health.` },
    ],
  };

  // 3. Heart Disease Screening Score
  let lipidWeight = 0;
  if (totalChol !== null && totalChol >= 240) lipidWeight += 15;
  else if (totalChol !== null && totalChol >= 200) lipidWeight += 8;
  if (ldl !== null && ldl >= 160) lipidWeight += 15;
  else if (ldl !== null && ldl >= 130) lipidWeight += 8;
  if (hdl !== null) {
    if (hdl < 40) lipidWeight += 12;
    else if (hdl >= 60) lipidWeight -= 8;
  }
  const famHeartWeight = famText.includes('heart') || famText.includes('cardiac') ? 12 : 0;
  const heartSymptomWeight = cardiacSymptoms.length > 0 ? 15 : (data.symptoms.length > 0 ? 5 : 0);
  const heartRisk = clampScore(
    5 + ageWeight + bmiWeight + bpWeight + smokingWeight + Math.round(sugarWeight / 2) + lipidWeight + famHeartWeight + exerciseWeight + heartSymptomWeight,
  );
  const hdMissing: string[] = [];
  if (totalChol === null) hdMissing.push('Total Cholesterol (mg/dL)');
  if (hdl === null) hdMissing.push('HDL Cholesterol (mg/dL)');
  if (ldl === null) hdMissing.push('LDL Cholesterol (mg/dL)');
  if (!hasText(data.familyHistory)) hdMissing.push('Family History');

  const heartPrediction: RiskPrediction = {
    riskPercentage: heartRisk,
    riskLevel: getRiskLevel(heartRisk),
    confidenceScore: 0,
    predictionMethod: 'Rule-Based Screening Score',
    isExperimental: true,
    validationMetrics: EXPERIMENTAL_ML_BENCHMARKS.heartDisease,
    missingMeasurements: hdMissing,
    clinicalLimitations:
      'Client screening score does not replace a full clinical ASCVD Pooled Cohort / QRISK evaluation or ECG when lipids or cardiac history are missing.',
    primaryInsight:
      heartRisk >= 50
        ? 'Multiple cardiovascular risk indicators detected; schedule a formal clinical evaluation and fasting lipid profile.'
        : 'Overall baseline cardiovascular screening score appears moderate-to-low from available inputs.',
    recommendation:
      heartRisk >= 50
        ? 'Consult a physician for a full lipid panel and cardiac checkup, eliminate tobacco exposure, and seek urgent care (112) for chest pain or breathlessness.'
        : 'Maintain regular aerobic activity (150 min/week), heart-healthy dietary fats, and periodic lipid/BP checkups.',
    contributingFactors: [
      { name: 'Blood Pressure (SYS/DIA)', weight: bpWeight, color: '#f43f5e', description: sysBP !== null ? `BP reading ${sysBP}/${diaBP} mmHg influences cardiac workload.` : 'BP missing.' },
      ...(totalChol !== null || ldl !== null || hdl !== null
        ? [{ name: 'Lipid Profile', weight: lipidWeight, color: '#e11d48', description: `Provided lipids (Total ${totalChol ?? 'N/A'}, HDL ${hdl ?? 'N/A'}, LDL ${ldl ?? 'N/A'} mg/dL).` }]
        : []),
      { name: 'Reported Symptoms', weight: heartSymptomWeight, color: '#0ea5e9', description: data.symptoms.length > 0 ? `Reported symptoms (${data.symptoms.join(', ')}) add screening attention.` : 'No acute cardiac symptoms reported.' },
      { name: 'Smoking Status', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) affects coronary endothelium.` },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Exercise habit (${data.exerciseFrequency}) protects cardiovascular health.` },
    ],
  };

  const extended = computeExtendedPredictions(data);
  const emergencyEvaluation = evaluateEmergencyRedFlags(data);
  const vitalInterpretations = buildVitalInterpretations(data);
  const mentalWellness = evaluateMentalWellness(data);

  return {
    diabetes: diabetesPrediction,
    hypertension: htnPrediction,
    heartDisease: heartPrediction,
    stroke: extended.stroke,
    kidneyDisease: extended.kidneyDisease,
    respiratory: extended.respiratory,
    emergencyEvaluation,
    vitalInterpretations,
    mentalWellness,
    dateGenerated: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
    disclaimer:
      'Educational & Preventive Screening Only: Outputs represent experimental synthetic-cohort ML or rule-based clinical/behavioral guideline screening scores—not medical diagnoses.',
  };
};

const EMPTY_ASSESSMENT: AssessmentData = {
  age: '30',
  gender: 'Other',
  height: '170',
  weight: '70',
  bloodPressure: '120/80',
  bloodSugar: '90',
  glucoseType: 'Fasting',
  heartRate: '72',
  smokingStatus: 'Never',
  exerciseFrequency: 'Weekly',
  symptoms: [],
};

export const withExtendedPredictions = (
  results: PredictionResults,
  assessment?: AssessmentData | null,
): PredictionResults => {
  const ctx = assessment || EMPTY_ASSESSMENT;
  const extended = computeExtendedPredictions(ctx);
  const emergencyEvaluation = results.emergencyEvaluation || evaluateEmergencyRedFlags(ctx);
  const vitalInterpretations = results.vitalInterpretations || buildVitalInterpretations(ctx);
  const mentalWellness = results.mentalWellness || evaluateMentalWellness(ctx);

  return {
    ...results,
    diabetes: {
      ...results.diabetes,
      predictionMethod: results.diabetes.predictionMethod || (results.diabetes.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score'),
    },
    hypertension: {
      ...results.hypertension,
      predictionMethod: results.hypertension.predictionMethod || (results.hypertension.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score'),
    },
    heartDisease: {
      ...results.heartDisease,
      predictionMethod: results.heartDisease.predictionMethod || (results.heartDisease.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score'),
    },
    stroke: results.stroke || extended.stroke,
    kidneyDisease: results.kidneyDisease || extended.kidneyDisease,
    respiratory: results.respiratory || extended.respiratory,
    emergencyEvaluation,
    vitalInterpretations,
    mentalWellness,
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
