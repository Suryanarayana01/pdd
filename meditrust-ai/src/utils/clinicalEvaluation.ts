import type { AssessmentData } from '../context/HealthContext';

export interface EmergencyEvaluation {
  isEmergency: boolean;
  emergencyNumber: string;
  alerts: string[];
  message: string;
}

export interface VitalInterpretations {
  bmi: number | null;
  bmiClassification: {
    category: string;
    source: string;
    note: string;
  };
  bloodPressure: {
    category: string;
    systolicStatus: string;
    diastolicStatus: string;
    guideline: string;
    reason: string;
    repeatAdvice: string;
    isCrisis: boolean;
  };
  glucose: {
    category: string;
    glucoseType: 'Fasting' | 'Random';
    referenceRange: string;
    hba1cCategory: string;
    note: string;
  };
  heartRate: {
    category: string;
    referenceRange: string;
    note: string;
  };
}

export interface MLValidationMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  brier_score_calibrated: number;
  test_set_size: number;
  calibration_method: string;
  validation_status: string;
  dataset_limitations: string;
}

// Held-out test evaluation exported by meditrust-ai/ml/train.py (synthetic 1,500-row cohort)
export const EXPERIMENTAL_ML_BENCHMARKS: Record<'diabetes' | 'hypertension' | 'heartDisease', MLValidationMetrics> = {
  diabetes: {
    accuracy: 0.74,
    precision: 0.738,
    recall: 0.728,
    f1_score: 0.733,
    roc_auc: 0.816,
    brier_score_calibrated: 0.1753,
    test_set_size: 300,
    calibration_method: 'Platt Sigmoid Scaling (isolated 20% calibration split)',
    validation_status: 'Experimental (Synthetic cohort only — not externally validated on real patient cohorts)',
    dataset_limitations: 'Trained on 1,500 synthetically generated records using 19 baseline features; optional biomarkers (HbA1c, family history) are applied as clinical modifiers only.',
  },
  hypertension: {
    accuracy: 0.707,
    precision: 0.697,
    recall: 0.809,
    f1_score: 0.749,
    roc_auc: 0.789,
    brier_score_calibrated: 0.1886,
    test_set_size: 300,
    calibration_method: 'Platt Sigmoid Scaling (isolated 20% calibration split)',
    validation_status: 'Experimental (Synthetic cohort only — not externally validated on real patient cohorts)',
    dataset_limitations: 'Trained on 1,500 synthetically generated records; hypertension requires repeat resting measurements across separate days.',
  },
  heartDisease: {
    accuracy: 0.67,
    precision: 0.637,
    recall: 0.554,
    f1_score: 0.593,
    roc_auc: 0.74,
    brier_score_calibrated: 0.2065,
    test_set_size: 300,
    calibration_method: 'Platt Sigmoid Scaling (isolated 20% calibration split)',
    validation_status: 'Experimental (Synthetic cohort only — not externally validated on real patient cohorts)',
    dataset_limitations: 'Trained on 1,500 synthetically generated records without lipid subfractions (Total/HDL/LDL) in the base training matrix.',
  },
};

export function toOptionalNumber(val: number | string | undefined | null): number | null {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export function parseBloodPressureSafe(bpRaw?: string | null): { sys: number | null; dia: number | null; valid: boolean } {
  if (!bpRaw || !bpRaw.includes('/')) return { sys: null, dia: null, valid: false };
  const parts = bpRaw.trim().split('/');
  if (parts.length !== 2) return { sys: null, dia: null, valid: false };
  const sys = Number(parts[0]);
  const dia = Number(parts[1]);
  if (!Number.isFinite(sys) || !Number.isFinite(dia) || sys < 50 || sys > 300 || dia < 30 || dia > 200) {
    return { sys: null, dia: null, valid: false };
  }
  return { sys: Math.round(sys), dia: Math.round(dia), valid: true };
}

export function computeBmi(heightRaw: number | string | undefined, weightRaw: number | string | undefined): number | null {
  const h = toOptionalNumber(heightRaw);
  const w = toOptionalNumber(weightRaw);
  if (h === null || w === null || h <= 0 || w <= 0) return null;
  return Number((w / Math.pow(h / 100, 2)).toFixed(1));
}

export function classifyBmiWho(bmi: number | null): { category: string; source: string; note: string } {
  if (bmi === null) {
    return {
      category: 'Not Available',
      source: 'World Health Organization (WHO)',
      note: 'Height or weight missing; BMI cannot be computed.',
    };
  }
  let category: string;
  if (bmi < 18.5) category = 'Underweight (< 18.5 kg/m²)';
  else if (bmi < 25.0) category = 'Normal Weight (18.5–24.9 kg/m²)';
  else if (bmi < 30.0) category = 'Overweight (25.0–29.9 kg/m²)';
  else if (bmi < 35.0) category = 'Obesity Class I (30.0–34.9 kg/m²)';
  else if (bmi < 40.0) category = 'Obesity Class II (35.0–39.9 kg/m²)';
  else category = 'Obesity Class III (>= 40.0 kg/m²)';

  return {
    category,
    source: 'World Health Organization (WHO)',
    note: 'BMI = Weight (kg) / Height (m)². Screening metric only; does not diagnose body fatness or disease alone.',
  };
}

export function interpretBloodPressure(sys: number | null, dia: number | null): VitalInterpretations['bloodPressure'] {
  if (sys === null || dia === null) {
    return {
      category: 'Invalid or Missing Reading',
      systolicStatus: 'Not Provided',
      diastolicStatus: 'Not Provided',
      guideline: 'ACC/AHA 2017 High Blood Pressure Guideline',
      reason: 'A valid SYS/DIA reading was not recorded.',
      repeatAdvice: 'Enter a valid resting blood pressure reading (e.g., 120/80 mmHg).',
      isCrisis: false,
    };
  }

  const systolicStatus =
    sys < 120 ? 'Normal (< 120 mmHg)' :
    sys <= 129 ? 'Elevated (120–129 mmHg)' :
    sys <= 139 ? 'Stage 1 Range (130–139 mmHg)' :
    sys < 180 ? 'Stage 2 Range (140–179 mmHg)' :
    'Hypertensive Crisis Range (>= 180 mmHg)';

  const diastolicStatus =
    dia < 80 ? 'Normal (< 80 mmHg)' :
    dia <= 89 ? 'Stage 1 Range (80–89 mmHg)' :
    dia < 120 ? 'Stage 2 Range (90–119 mmHg)' :
    'Hypertensive Crisis Range (>= 120 mmHg)';

  const isCrisis = sys >= 180 || dia >= 120;
  let category = 'Normal';
  let reason = `Both systolic (${sys} mmHg) and diastolic (${dia} mmHg) are below 120/80 mmHg.`;
  let repeatAdvice = 'Maintain routine annual screening; a single reading is informational.';

  if (isCrisis) {
    category = 'Hypertensive Crisis Range';
    reason = `Systolic (${sys} mmHg) and/or diastolic (${dia} mmHg) reaches >= 180/120 mmHg.`;
    repeatAdvice = 'Rest 5 minutes and repeat; if still >= 180/120 mmHg or with chest pain, breathlessness, or neurological signs, seek emergency care (112) immediately.';
  } else if (sys >= 140 || dia >= 90) {
    category = 'Stage 2 Hypertension Range';
    reason = `Assigned by highest component: systolic ${sys} mmHg (${systolicStatus}) and diastolic ${dia} mmHg (${diastolicStatus}).`;
    repeatAdvice = 'Hypertension is not diagnosed from one reading—record repeat resting measurements across separate days and consult a clinician.';
  } else if ((sys >= 130 && sys <= 139) || (dia >= 80 && dia <= 89)) {
    category = 'Stage 1 Hypertension Range';
    reason = `Assigned because systolic ${sys} mmHg (${systolicStatus}) or diastolic ${dia} mmHg (${diastolicStatus}) falls in Stage 1 thresholds.`;
    repeatAdvice = 'Confirm with standardized repeat measurements on 2+ separate visits.';
  } else if (sys >= 120 && sys <= 129 && dia < 80) {
    category = 'Elevated Blood Pressure';
    reason = `Systolic ${sys} mmHg is 120–129 while diastolic ${dia} mmHg remains < 80.`;
    repeatAdvice = 'Repeat measurement in 3–6 months alongside sodium moderation and aerobic activity.';
  }

  return {
    category,
    systolicStatus,
    diastolicStatus,
    guideline: 'ACC/AHA 2017 High Blood Pressure Guideline',
    reason,
    repeatAdvice,
    isCrisis,
  };
}

export function interpretHba1c(hba1c: number | null): string {
  if (hba1c === null) {
    return 'Not Provided (ADA Reference: Normal < 5.7% | Prediabetes 5.7–6.4% | Diabetes range >= 6.5%)';
  }
  if (hba1c < 5.7) return `${hba1c.toFixed(1)}% — Normal (< 5.7%)`;
  if (hba1c < 6.5) return `${hba1c.toFixed(1)}% — Prediabetes Range (5.7–6.4%)`;
  return `${hba1c.toFixed(1)}% — Elevated Range (>= 6.5%)`;
}

export function interpretGlucose(
  glucose: number | null,
  glucoseType: 'Fasting' | 'Random' = 'Fasting',
  hba1c: number | null = null,
): VitalInterpretations['glucose'] {
  const gType: 'Fasting' | 'Random' = glucoseType === 'Random' ? 'Random' : 'Fasting';
  const ref =
    gType === 'Fasting'
      ? 'ADA Fasting Plasma Glucose: Normal 70–99 mg/dL | Prediabetes 100–125 mg/dL | Diabetes range >= 126 mg/dL'
      : 'ADA Random Blood Glucose: Typical < 140 mg/dL | Indeterminate 140–199 mg/dL | >= 200 mg/dL with classic symptoms warrants confirmatory testing';

  if (glucose === null) {
    return {
      category: 'Not Available',
      glucoseType: gType,
      referenceRange: ref,
      hba1cCategory: interpretHba1c(hba1c),
      note: 'Glucose measurement is missing.',
    };
  }

  let category: string;
  if (gType === 'Fasting') {
    category =
      glucose < 54 ? 'Clinically Significant Hypoglycemia (< 54 mg/dL)' :
      glucose < 70 ? 'Low Fasting Glucose (< 70 mg/dL)' :
      glucose <= 99 ? 'Normal Fasting Glucose (70–99 mg/dL)' :
      glucose <= 125 ? 'Prediabetes / Impaired Fasting Glucose Range (100–125 mg/dL)' :
      'Hyperglycemic / Diabetes Screening Range (>= 126 mg/dL)';
  } else {
    category =
      glucose < 54 ? 'Clinically Significant Hypoglycemia (< 54 mg/dL)' :
      glucose < 70 ? 'Low Random Glucose (< 70 mg/dL)' :
      glucose < 140 ? 'Normal Random Glucose Range (< 140 mg/dL)' :
      glucose < 200 ? 'Indeterminate Post-Meal / Random Glucose (140–199 mg/dL)' :
      'Markedly Elevated Random Glucose (>= 200 mg/dL)';
  }

  return {
    category,
    glucoseType: gType,
    referenceRange: ref,
    hba1cCategory: interpretHba1c(hba1c),
    note: 'Diabetes cannot be diagnosed from a single glucose measurement; confirmatory repeat testing or HbA1c by a physician is required.',
  };
}

export function interpretHeartRate(hr: number | null): VitalInterpretations['heartRate'] {
  const referenceRange = '60–100 bpm (AHA Adult Resting Reference)';
  if (hr === null) {
    return { category: 'Not Available', referenceRange, note: 'Resting heart rate not provided.' };
  }
  if (hr < 50) {
    return {
      category: 'Marked Bradycardia (< 50 bpm)',
      referenceRange,
      note: 'May reflect athletic conditioning, medications, or conduction delay; evaluate promptly if dizzy or lightheaded. Heart rate alone does not diagnose heart disease.',
    };
  }
  if (hr < 60) {
    return {
      category: 'Mild Bradycardia (50–59 bpm)',
      referenceRange,
      note: 'Often normal in active individuals; interpret alongside medications and symptoms.',
    };
  }
  if (hr <= 100) {
    return {
      category: 'Normal Resting Pulse (60–100 bpm)',
      referenceRange,
      note: 'Within typical AHA resting range; normal heart rate alone does not exclude cardiovascular disease.',
    };
  }
  if (hr <= 120) {
    return {
      category: 'Mild Sinus Tachycardia Range (101–120 bpm)',
      referenceRange,
      note: 'May reflect stress, fever, dehydration, caffeine, or cardiopulmonary load; repeat after rest.',
    };
  }
  return {
    category: 'Marked Resting Tachycardia (> 120 bpm)',
    referenceRange,
    note: 'Persistently elevated resting heart rate > 120 bpm warrants clinical assessment.',
  };
}

export function evaluateEmergencyRedFlags(data: AssessmentData): EmergencyEvaluation {
  const symptoms = new Set(data.symptoms || []);
  const bp = parseBloodPressureSafe(data.bloodPressure);
  const glucose = toOptionalNumber(data.bloodSugar);
  const hr = toOptionalNumber(data.heartRate);
  const spo2 = toOptionalNumber(data.spo2);

  const alerts: string[] = [];
  if (symptoms.has('Chest Pain')) {
    alerts.push('Chest Pain reported — requires urgent cardiac evaluation; do not rely on a low AI score.');
  }
  if (symptoms.has('Shortness of Breath')) {
    alerts.push('Shortness of Breath reported — requires prompt cardiopulmonary assessment.');
  }
  if (spo2 !== null && spo2 < 90) {
    alerts.push(`Critically low Oxygen Saturation (SpO2 ${spo2}% < 90%) — seek emergency oxygen/medical care.`);
  }
  if (bp.valid && bp.sys !== null && bp.dia !== null && (bp.sys >= 180 || bp.dia >= 120)) {
    alerts.push(`Hypertensive crisis range blood pressure (${bp.sys}/${bp.dia} mmHg >= 180/120 mmHg).`);
  }
  if (symptoms.has('Tingling or Numbness') || (symptoms.has('Blurred Vision') && symptoms.has('Dizziness'))) {
    alerts.push('Sudden neurological symptoms (numbness, blurred vision, dizziness) may indicate stroke/TIA — seek urgent FAST neurological evaluation.');
  }
  if (hr !== null && (hr > 130 || hr < 40)) {
    alerts.push(`Extreme resting heart rate (${hr} bpm) detected.`);
  }
  if (glucose !== null && (glucose < 54 || glucose >= 350)) {
    alerts.push(`Critical blood glucose level (${glucose} mg/dL) detected.`);
  }

  return {
    isEmergency: alerts.length > 0,
    emergencyNumber: '112',
    alerts,
    message:
      alerts.length > 0
        ? 'URGENT MEDICAL SAFETY ALERT: Emergency warning signs detected. Call 112 (India) or visit the nearest emergency department immediately — never delay care based on an automated low risk estimate.'
        : '',
  };
}

export function buildVitalInterpretations(data: AssessmentData): VitalInterpretations {
  const bmi = computeBmi(data.height, data.weight);
  const bp = parseBloodPressureSafe(data.bloodPressure);
  const glucose = toOptionalNumber(data.bloodSugar);
  const hba1c = toOptionalNumber(data.hba1c);
  const hr = toOptionalNumber(data.heartRate);

  return {
    bmi,
    bmiClassification: classifyBmiWho(bmi),
    bloodPressure: interpretBloodPressure(bp.sys, bp.dia),
    glucose: interpretGlucose(glucose, data.glucoseType === 'Random' ? 'Random' : 'Fasting', hba1c),
    heartRate: interpretHeartRate(hr),
  };
}
