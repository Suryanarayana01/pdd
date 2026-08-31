export interface AssessmentData {
  age: number | '';
  gender: string;
  height: number | '';
  weight: number | '';
  bloodPressure: string;
  bloodSugar: number | '';
  heartRate: number | '';
  smokingStatus: string;
  exerciseFrequency: string;
  symptoms: string[];
}

export interface RiskPrediction {
  riskPercentage: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  confidenceScore: number;
  contributingFactors: { name: string; weight: number; color: string; description: string }[];
  primaryInsight: string;
}

export interface PredictionResults {
  diabetes: RiskPrediction;
  hypertension: RiskPrediction;
  heartDisease: RiskPrediction;
  dateGenerated: string;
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

export const generatePrediction = (data: AssessmentData): PredictionResults => {
  const age = Number(data.age) || 30;
  const bmi = (Number(data.weight) / Math.pow(Number(data.height) / 100, 2)) || 22;
  const { sys: sysBP } = parseBP(data.bloodPressure);
  const bloodSugar = Number(data.bloodSugar) || 90;
  
  // Weights setup
  const ageWeight = age > 50 ? 15 : (age > 40 ? 10 : 5);
  const bmiWeight = bmi > 30 ? 20 : (bmi > 25 ? 10 : 0);
  const sysBPWeight = sysBP > 140 ? 25 : (sysBP > 130 ? 15 : 0);
  const sugarWeight = bloodSugar > 125 ? 30 : (bloodSugar > 100 ? 15 : 0);
  const smokingWeight = data.smokingStatus === 'Current' ? 20 : (data.smokingStatus === 'Former' ? 10 : -5);
  const exerciseWeight = data.exerciseFrequency === 'Never' ? 15 : (data.exerciseFrequency === 'Daily' ? -20 : -10);

  // Diabetes
  let diabetesRisk = 10 + ageWeight + bmiWeight + sugarWeight + exerciseWeight;
  diabetesRisk = Math.max(5, Math.min(95, diabetesRisk));
  
  const diabetesPrediction: RiskPrediction = {
    riskPercentage: diabetesRisk,
    riskLevel: getRiskLevel(diabetesRisk),
    confidenceScore: 92,
    primaryInsight: diabetesRisk > 50 
      ? "Elevated blood sugar and BMI are primary drivers." 
      : "Healthy metrics indicate low risk.",
    contributingFactors: [
      { name: 'Blood Sugar', weight: sugarWeight, color: '#f43f5e', description: `Your fasting blood sugar of ${bloodSugar} mg/dL highly influences this score.` },
      { name: 'BMI', weight: bmiWeight, color: '#f59e0b', description: `Your calculated BMI is ${bmi.toFixed(1)}.` },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Your exercise frequency (${data.exerciseFrequency}) serves as a modifying factor.` }
    ]
  };

  // Hypertension
  let htnRisk = 15 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + exerciseWeight;
  htnRisk = Math.max(5, Math.min(95, htnRisk));

  const htnPrediction: RiskPrediction = {
    riskPercentage: htnRisk,
    riskLevel: getRiskLevel(htnRisk),
    confidenceScore: 89,
    primaryInsight: htnRisk > 50 
      ? "High systolic pressure and lifestyle factors increase risk." 
      : "Blood pressure is well within normal ranges.",
    contributingFactors: [
      { name: 'Blood Pressure', weight: sysBPWeight, color: '#f43f5e', description: `Your systolic reading of ${sysBP} mmHg is a major factor.` },
      { name: 'Age', weight: ageWeight, color: '#94a3b8', description: `Vascular elasticity typically decreases with age.` },
      { name: 'Smoking', weight: smokingWeight, color: '#f59e0b', description: `Smoking status (${data.smokingStatus}) directly impacts arterial health.` }
    ]
  };

  // Heart Disease
  let heartRisk = 5 + ageWeight + bmiWeight + sysBPWeight + smokingWeight + (sugarWeight/2) + exerciseWeight;
  if (data.symptoms.includes('Shortness of Breath') || data.symptoms.includes('Dizziness') || data.symptoms.includes('Chest Pain')) {
    heartRisk += 15;
  }
  heartRisk = Math.max(5, Math.min(95, heartRisk));

  const heartPrediction: RiskPrediction = {
    riskPercentage: heartRisk,
    riskLevel: getRiskLevel(heartRisk),
    confidenceScore: 94,
    primaryInsight: heartRisk > 50 
      ? "Multiple compounding risk factors detected. Consult a physician." 
      : "Your overall cardiovascular profile is strong.",
    contributingFactors: [
      { name: 'Blood Pressure', weight: sysBPWeight, color: '#f43f5e', description: `High blood pressure strains the heart over time.` },
      { name: 'Symptoms', weight: data.symptoms.length > 0 ? 15 : 0, color: '#0ea5e9', description: `Reported symptoms like chest pain or shortness of breath are heavily weighted.` },
      { name: 'Activity Level', weight: exerciseWeight, color: '#10b981', description: `Regular exercise dramatically protects cardiovascular health.` },
      { name: 'Smoking', weight: smokingWeight, color: '#f59e0b', description: `Nicotine exposure creates severe long-term cardiac risks.` }
    ]
  };

  return {
    diabetes: diabetesPrediction,
    hypertension: htnPrediction,
    heartDisease: heartPrediction,
    dateGenerated: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  };
};
