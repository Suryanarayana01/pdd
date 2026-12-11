import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { useHealthContext } from '../context/HealthContext';
import type { AssessmentData, RiskPrediction } from '../context/HealthContext';
import { Droplet, Activity, Heart, Brain, ShieldCheck, Wind, ShieldAlert, Award, UserCheck, AlertTriangle, Info, TrendingUp } from 'lucide-react';
import { getAllDiseaseEntries, type DiseaseKey } from '../utils/mockAIEngine';
import { EXPERIMENTAL_ML_BENCHMARKS, computeBmi, evaluateMentalWellness, parseBloodPressureSafe, toOptionalNumber } from '../utils/clinicalEvaluation';

const buildComparisonChanges = (
  category: DiseaseKey,
  currentData: AssessmentData,
  currentPred: RiskPrediction,
  prevData?: AssessmentData,
  prevPred?: RiskPrediction
): string[] => {
  if (!prevData || !prevPred) return [];
  const notes: string[] = [];
  const deltaRisk = currentPred.riskPercentage - prevPred.riskPercentage;
  if (deltaRisk !== 0) {
    notes.push(
      `Estimated ${category} score ${deltaRisk > 0 ? 'increased' : 'decreased'} by ${Math.abs(deltaRisk)} percentage points (from ${prevPred.riskPercentage}% to ${currentPred.riskPercentage}%).`
    );
  } else {
    notes.push(`Estimated ${category} score remained unchanged at ${currentPred.riskPercentage}%.`);
  }

  const curBmi = computeBmi(currentData.height, currentData.weight);
  const oldBmi = computeBmi(prevData.height, prevData.weight);
  if (curBmi !== null && oldBmi !== null && curBmi !== oldBmi) {
    notes.push(`BMI shifted from ${oldBmi.toFixed(1)} to ${curBmi.toFixed(1)} kg/m².`);
  }

  const curSugar = toOptionalNumber(currentData.bloodSugar);
  const oldSugar = toOptionalNumber(prevData.bloodSugar);
  if (curSugar !== null && oldSugar !== null && curSugar !== oldSugar) {
    notes.push(`Blood sugar changed from ${oldSugar} to ${curSugar} mg/dL.`);
  }

  const curBp = parseBloodPressureSafe(currentData.bloodPressure);
  const oldBp = parseBloodPressureSafe(prevData.bloodPressure);
  if (curBp.sys !== null && oldBp.sys !== null && (curBp.sys !== oldBp.sys || curBp.dia !== oldBp.dia)) {
    notes.push(`Blood pressure changed from ${prevData.bloodPressure} to ${currentData.bloodPressure} mmHg.`);
  }

  if (currentData.smokingStatus !== prevData.smokingStatus) {
    notes.push(`Smoking status updated from ${prevData.smokingStatus} to ${currentData.smokingStatus}.`);
  }
  if (currentData.exerciseFrequency !== prevData.exerciseFrequency) {
    notes.push(`Exercise frequency changed from ${prevData.exerciseFrequency} to ${currentData.exerciseFrequency}.`);
  }
  if (currentData.symptoms.length !== prevData.symptoms.length) {
    notes.push(`Reported symptom count changed from ${prevData.symptoms.length} to ${currentData.symptoms.length}.`);
  }
  return notes;
};

export default function ExplainableAI() {
  const { predictionResults, assessmentData, assessmentRecords, activeRecord } = useHealthContext();
  const [activeCategory, setActiveCategory] = useState<DiseaseKey>('heartDisease');
  const [activeTab, setActiveTab] = useState<'importance' | 'bias' | 'accuracy' | 'privacy'>('importance');

  // Consent states
  const [researchConsent, setResearchConsent] = useState(true);
  const [clinicianAccess, setClinicianAccess] = useState(true);
  const [optOutTelemetry, setOptOutTelemetry] = useState(false);
  const [expandedFactor, setExpandedFactor] = useState<string | null>(null);

  const getFactorDetail = (category: string, name: string, weight: number) => {
    if (category === 'diabetes') {
      if (name.toLowerCase().includes('sugar') || name.toLowerCase().includes('glucose')) {
        return {
          meaning: "Blood Sugar (Glucose) measures the concentration of glucose in your blood.",
          impact: `Your glucose level is a primary metabolic driver. The AI model assigned a weight of ${weight} because elevated sugar levels directly indicate insulin resistance.`,
          recommendation: "Limit simple carbohydrates, focus on fiber-rich grains, and check fasting blood sugar patterns."
        };
      }
      if (name.toLowerCase().includes('bmi') || name.toLowerCase().includes('weight') || name.toLowerCase().includes('height')) {
        return {
          meaning: "Body Mass Index (BMI) evaluates weight relative to height.",
          impact: `A weight of ${weight} was assigned. Higher BMI indexes correlate with elevated lipid stores which interfere with cellular insulin receptivity.`,
          recommendation: "Achieve a progressive weight reduction through a calibrated calorie deficit."
        };
      }
      if (name.toLowerCase().includes('activity') || name.toLowerCase().includes('exercise')) {
        return {
          meaning: "Physical Activity regulates sugar absorption in muscle tissues.",
          impact: `A weight of ${weight} was assigned. Regular aerobic work reduces diabetes risks by using blood sugar for direct cell energy.`,
          recommendation: "Aim for 30 minutes of cardiovascular walking daily."
        };
      }
    }

    if (category === 'hypertension') {
      if (name.toLowerCase().includes('pressure') || name.toLowerCase().includes('bp')) {
        return {
          meaning: "Blood Pressure measures the force of blood pumping against arterial walls.",
          impact: `Arterial tension is the main predictor of hypertension. The weight of ${weight} signifies systolic/diastolic force stretching blood vessels.`,
          recommendation: "Maintain salt intake under 2,000 mg daily and measure pressure regularly."
        };
      }
      if (name.toLowerCase().includes('smoking')) {
        return {
          meaning: "Smoking introduces nicotine which instantly constricts blood vessels.",
          impact: `A weight of ${weight} was assigned because vascular contraction forces the heart to pump with higher resistance.`,
          recommendation: "Participate in smoking cessation programs to restore arterial flexibility."
        };
      }
      if (name.toLowerCase().includes('age')) {
        return {
          meaning: "Vascular elasticity naturally changes over chronological age parameters.",
          impact: `Age holds a weight of ${weight}. Blood vessel walls thicken gradually over time, raising base pressure.`,
          recommendation: "Focus on cardiovascular workouts and stretching to preserve blood vessel response."
        };
      }
    }

    if (category === 'heartdisease' || category === 'heartDisease') {
      if (name.toLowerCase().includes('pressure') || name.toLowerCase().includes('bp')) {
        return {
          meaning: "High blood pressure strains the heart muscle over long periods.",
          impact: `A weight of ${weight} was calculated. Arterial resistance forces the left ventricle to pump harder, causing muscle fatigue.`,
          recommendation: "Ensure systolic readings remain consistently below 130 mmHg."
        };
      }
      if (name.toLowerCase().includes('symptoms') || name.toLowerCase().includes('pain') || name.toLowerCase().includes('headache')) {
        return {
          meaning: "Cardiovascular warning signs like shortness of breath or pressure.",
          impact: `Symptom flags hold a weight of ${weight}. Direct somatic cues suggest circulating limitations.`,
          recommendation: "Seek an immediate clinical ECG screening if symptoms escalate."
        };
      }
      if (name.toLowerCase().includes('activity') || name.toLowerCase().includes('exercise')) {
        return {
          meaning: "Regular physical activity strengthens heart muscle walls.",
          impact: `A weight of ${weight} was assigned. Active heart rates build capillary pathways, protecting the pump from stress.`,
          recommendation: "Target 150 minutes of light jogging or cycling weekly."
        };
      }
    }

    return {
      meaning: `${name} represents a lifestyle or somatic vital variable logged during your assessment.`,
      impact: `This factor is evaluated with a weight of ${weight} by the AI engine.`,
      recommendation: "Maintain a balanced lifestyle routine and repeat assessments monthly."
    };
  };

  if (!predictionResults) {
    return <Navigate to="/assessment" />;
  }

  const safeAssessmentData: AssessmentData = assessmentData || {
    age: '',
    gender: '',
    height: '',
    weight: '',
    bloodPressure: '',
    bloodSugar: '',
    heartRate: '',
    smokingStatus: 'Never',
    exerciseFrequency: 'Weekly',
    symptoms: [],
  };
  const diseaseEntries = getAllDiseaseEntries(predictionResults, assessmentData ?? undefined);
  const activeEntry = diseaseEntries.find(e => e.key === activeCategory) || diseaseEntries[0];
  const currentPrediction: RiskPrediction = activeEntry.prediction;
  const mentalWellness = predictionResults.mentalWellness || evaluateMentalWellness(safeAssessmentData);

  // Previous assessment comparison (when 2+ historical assessments exist)
  const currentRecordIndex = activeRecord ? assessmentRecords.findIndex(r => r.id === activeRecord.id) : 0;
  const previousRecord =
    currentRecordIndex >= 0 && currentRecordIndex + 1 < assessmentRecords.length
      ? assessmentRecords[currentRecordIndex + 1]
      : undefined;
  const prevPrediction: RiskPrediction | undefined = previousRecord
    ? ((previousRecord.predictionResults as unknown as Record<string, RiskPrediction | undefined>)[activeCategory])
    : undefined;
  const comparisonNotes = buildComparisonChanges(
    activeCategory,
    safeAssessmentData,
    currentPrediction,
    previousRecord?.assessmentData,
    prevPrediction
  );

  // Sort factors by absolute weight for the chart
  const chartData = [...currentPrediction.contributingFactors].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));

  const getCategoryIcon = () => {
    switch(activeCategory) {
      case 'diabetes': return <Droplet className="w-5 h-5" />;
      case 'hypertension': return <Activity className="w-5 h-5" />;
      case 'heartDisease': return <Heart className="w-5 h-5" />;
      case 'stroke': return <Brain className="w-5 h-5" />;
      case 'kidneyDisease': return <ShieldCheck className="w-5 h-5" />;
      case 'respiratory': return <Wind className="w-5 h-5" />;
    }
  };

  const getCategoryName = () => activeEntry.title;

  // Honest synthetic held-out validation metrics (from meditrust-ai/ml/evaluation/*_metrics.json, n=300 test split)
  const mlValidationChartData = [
    {
      metric: 'Accuracy',
      Diabetes: Math.round(EXPERIMENTAL_ML_BENCHMARKS.diabetes.accuracy * 100),
      Hypertension: Math.round(EXPERIMENTAL_ML_BENCHMARKS.hypertension.accuracy * 100),
      'Heart Disease': Math.round(EXPERIMENTAL_ML_BENCHMARKS.heartDisease.accuracy * 100),
    },
    {
      metric: 'Precision',
      Diabetes: Math.round(EXPERIMENTAL_ML_BENCHMARKS.diabetes.precision * 100),
      Hypertension: Math.round(EXPERIMENTAL_ML_BENCHMARKS.hypertension.precision * 100),
      'Heart Disease': Math.round(EXPERIMENTAL_ML_BENCHMARKS.heartDisease.precision * 100),
    },
    {
      metric: 'Recall',
      Diabetes: Math.round(EXPERIMENTAL_ML_BENCHMARKS.diabetes.recall * 100),
      Hypertension: Math.round(EXPERIMENTAL_ML_BENCHMARKS.hypertension.recall * 100),
      'Heart Disease': Math.round(EXPERIMENTAL_ML_BENCHMARKS.heartDisease.recall * 100),
    },
    {
      metric: 'F1 Score',
      Diabetes: Math.round(EXPERIMENTAL_ML_BENCHMARKS.diabetes.f1_score * 100),
      Hypertension: Math.round(EXPERIMENTAL_ML_BENCHMARKS.hypertension.f1_score * 100),
      'Heart Disease': Math.round(EXPERIMENTAL_ML_BENCHMARKS.heartDisease.f1_score * 100),
    },
    {
      metric: 'ROC-AUC',
      Diabetes: Math.round(EXPERIMENTAL_ML_BENCHMARKS.diabetes.roc_auc * 100),
      Hypertension: Math.round(EXPERIMENTAL_ML_BENCHMARKS.hypertension.roc_auc * 100),
      'Heart Disease': Math.round(EXPERIMENTAL_ML_BENCHMARKS.heartDisease.roc_auc * 100),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-sans">Explainable &amp; Ethical AI</h1>
        <p className="text-slate-600 mt-2 max-w-2xl mx-auto">Transparency, fairness, and accountability across physical risk models and MindTrack AI mental wellness screening.</p>
      </div>

      {/* Specialty/Category Switcher */}
      <div className="flex flex-wrap justify-center gap-3 mb-8">
        {diseaseEntries.map(entry => (
          <button 
            key={entry.key}
            onClick={() => setActiveCategory(entry.key)}
            className={`px-4 py-2.5 rounded-full font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              activeCategory === entry.key 
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/10 border border-teal-600' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {entry.key === 'diabetes' && <Droplet size={14} />}
            {entry.key === 'hypertension' && <Activity size={14} />}
            {entry.key === 'heartDisease' && <Heart size={14} />}
            {entry.key === 'stroke' && <Brain size={14} />}
            {entry.key === 'kidneyDisease' && <ShieldCheck size={14} />}
            {entry.key === 'respiratory' && <Wind size={14} />}
            {entry.shortTitle}
          </button>
        ))}
      </div>

      {/* Inner Ethical AI Sub-Tabs */}
      <div className="flex border-b border-slate-200 mb-8 max-w-2xl mx-auto justify-around">
        <button
          onClick={() => setActiveTab('importance')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'importance' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Feature Importance (SHAP)
        </button>
        <button
          onClick={() => setActiveTab('bias')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'bias' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Limitations &amp; Missing Data
        </button>
        <button
          onClick={() => setActiveTab('accuracy')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'accuracy' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Model Validation Metrics
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'privacy' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Data Privacy & Consent
        </button>
      </div>

      {/* Tab Renderings */}
      {activeTab === 'importance' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-8 rounded-2xl flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                {getCategoryIcon()} Feature Importance
              </h2>
              <span className="text-sm font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200">
                {getCategoryName()}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              This chart visualizes exact TreeSHAP values (when served by the Python ML backend) or weighted screening points assigned to your inputs. Positive values raise estimated risk; negative values are protective. Feature importance does not prove medical causation.
            </p>
            
            <div className="flex-grow min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{fill: '#475569', fontSize: 11, fontWeight: 600}} />
                  <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="weight" radius={[0, 4, 4, 0]} barSize={24}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-teal-50 border border-teal-100 p-6 rounded-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 block">Prediction Methodology</span>
                  <h3 className="font-bold text-teal-950 text-base">
                    {currentPrediction.predictionMethod || (currentPrediction.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score')}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                    {currentPrediction.confidenceScore > 0 ? 'Synthetic Test Accuracy' : 'Validation Mode'}
                  </span>
                  <span className="font-bold text-teal-800 text-lg">
                    {currentPrediction.confidenceScore > 0 ? `${currentPrediction.confidenceScore}%` : 'Guideline Rules'}
                  </span>
                </div>
              </div>

              {currentPrediction.confidenceScore > 0 && (
                <div className="flex-1 bg-teal-200 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-teal-600 h-2.5 rounded-full transition-all duration-700" style={{ width: `${currentPrediction.confidenceScore}%` }}></div>
                </div>
              )}

              <p className="text-xs text-teal-900 leading-relaxed">
                {currentPrediction.clinicalLimitations || 'Disease risk probability and model test accuracy are distinct concepts. This tool is experimental and does not provide clinical diagnoses.'}
              </p>

              {currentPrediction.missingMeasurements && currentPrediction.missingMeasurements.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  <strong>Missing Clinical Measurements:</strong> {currentPrediction.missingMeasurements.join(', ')}
                </div>
              )}
            </div>

            {comparisonNotes.length > 0 && (
              <div className="glass-card p-5 rounded-2xl border border-slate-200 bg-white">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <TrendingUp size={14} className="text-teal-600" /> Change vs. Previous Assessment ({previousRecord?.dateFormatted})
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  {comparisonNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider px-2">Personalized Factor Explanations</h3>
            
            <div className="space-y-4">
              {chartData.map((factor, idx) => {
                const isExpanded = expandedFactor === factor.name;
                const detail = getFactorDetail(activeCategory, factor.name, factor.weight);
                return (
                  <div 
                    key={idx} 
                    className="glass-card p-6 rounded-2xl border-l-4 transition-all duration-200" 
                    style={{ borderLeftColor: factor.color }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-900 text-sm">{factor.name}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        factor.weight > 0 ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      }`}>
                        {factor.weight > 0 ? 'Risk Enhancer' : 'Protective Factor'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{factor.description}</p>
                    
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => setExpandedFactor(isExpanded ? null : factor.name)}
                        className="text-xs font-bold text-teal-600 hover:underline cursor-pointer bg-transparent border-none outline-none"
                      >
                        {isExpanded ? 'Show Less' : 'Know More →'}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-xs leading-relaxed font-semibold animate-fadeIn">
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">What this means</span>
                          <span className="text-slate-700">{detail.meaning}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">AI Influence weight</span>
                          <span className="text-slate-700">{detail.impact}</span>
                        </div>
                        <div className="p-3 bg-teal-50/30 rounded-xl border border-teal-100/50">
                          <span className="text-teal-800 block text-[10px] font-bold uppercase mb-0.5">Clinical Suggestion</span>
                          <span className="text-teal-900">{detail.recommendation}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 italic">
                          * Disclaimer: This represents an AI-assisted parameter analysis. Consult a physician for diagnosis.
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bias' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="text-amber-600" /> Missing Clinical Data &amp; Gaps ({getCategoryName()})
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-5 font-medium">
              Missing laboratory biomarkers are never filled with assumed healthy defaults. Providing optional labs improves clinical context while keeping missing measurements transparent.
            </p>
            {currentPrediction.missingMeasurements && currentPrediction.missingMeasurements.length > 0 ? (
              <ul className="space-y-2.5 text-xs">
                {currentPrediction.missingMeasurements.map((m, idx) => (
                  <li key={idx} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold flex items-center gap-2">
                    <Info size={14} className="text-amber-600 shrink-0" /> {m} — Not provided in current assessment
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                All key optional parameters evaluated for {getCategoryName()} were supplied in this assessment.
              </div>
            )}
          </div>

          <div className="glass-card p-8 rounded-2xl flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <ShieldAlert className="text-teal-600" /> Known Model &amp; Demographic Limitations
              </h3>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <div className="p-3.5 border border-slate-200 rounded-xl bg-slate-50">
                  <strong className="text-slate-900 block mb-1">Synthetic Training Cohort Scope</strong>
                  The 3 ML models (Diabetes, Hypertension, Heart Disease) were trained on 1,500 synthetic records (60/20/20 Train/Calibration/Test split) and have not undergone multi-center external clinical validation.
                </div>
                <div className="p-3.5 border border-slate-200 rounded-xl bg-slate-50">
                  <strong className="text-slate-900 block mb-1">Demographic Representation Disclosure</strong>
                  Demographic parity is not clinically verified on real patient populations. Gender values outside binary Female/Male default to baseline encoding in the synthetic feature matrix.
                </div>
                <div className="p-3.5 border border-slate-200 rounded-xl bg-slate-50">
                  <strong className="text-slate-900 block mb-1">Guideline vs. ML Separation</strong>
                  Stroke, Kidney Disease, and Respiratory Illness rely on rule-based guideline screening rather than fitted ML probabilities. A single reading does not establish diagnosis.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'accuracy' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Award className="text-teal-600" /> Held-Out Synthetic Test Set Validation (n=300)
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-6 font-medium">
              Actual post-calibration metrics measured on an isolated 20% test split (300 synthetic samples) with Platt Sigmoid calibration. Experimental benchmark only.
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mlValidationChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 650 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                  <Bar dataKey="Diabetes" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Hypertension" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Heart Disease" fill="#e11d48" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-8 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Calibration &amp; Brier Scores</h3>
              <div className="space-y-3 text-xs">
                <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50 flex justify-between items-center">
                  <div>
                    <strong className="text-slate-900 block">Diabetes (Calibrated RF + TreeSHAP)</strong>
                    <span className="text-slate-500">ROC-AUC: {EXPERIMENTAL_ML_BENCHMARKS.diabetes.roc_auc} | Brier: {EXPERIMENTAL_ML_BENCHMARKS.diabetes.brier_score_calibrated}</span>
                  </div>
                  <span className="font-bold text-teal-700">Acc 74.0%</span>
                </div>
                <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50 flex justify-between items-center">
                  <div>
                    <strong className="text-slate-900 block">Hypertension (Calibrated RF + TreeSHAP)</strong>
                    <span className="text-slate-500">ROC-AUC: {EXPERIMENTAL_ML_BENCHMARKS.hypertension.roc_auc} | Brier: {EXPERIMENTAL_ML_BENCHMARKS.hypertension.brier_score_calibrated}</span>
                  </div>
                  <span className="font-bold text-amber-700">Acc 70.7%</span>
                </div>
                <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50 flex justify-between items-center">
                  <div>
                    <strong className="text-slate-900 block">Heart Disease (Calibrated RF + TreeSHAP)</strong>
                    <span className="text-slate-500">ROC-AUC: {EXPERIMENTAL_ML_BENCHMARKS.heartDisease.roc_auc} | Brier: {EXPERIMENTAL_ML_BENCHMARKS.heartDisease.brier_score_calibrated}</span>
                  </div>
                  <span className="font-bold text-rose-700">Acc 67.0%</span>
                </div>
              </div>
            </div>
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs font-medium mt-6">
              <strong>Important Notice:</strong> Stroke, Kidney Disease, and Respiratory Illness currently use transparent clinical guideline/rule-based heuristics and do not report synthetic ML test accuracy.
            </div>
          </div>
        </div>
      )}

      {activeTab === 'privacy' && (
        <div className="max-w-3xl mx-auto glass-card p-8 rounded-2xl space-y-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 flex items-center gap-2">
              <UserCheck className="text-teal-600" /> Privacy & Consent Center
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">Configure how your diagnostic inputs and medical parameters are processed.</p>
          </div>

          <div className="divide-y divide-slate-100 space-y-6">
            <div className="flex items-center justify-between pt-6 first:pt-0">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Anonymized Research Sharing</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Share anonymized telemetry to help audit clinician consensus models.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={researchConsent} onChange={() => setResearchConsent(!researchConsent)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Clinician Profile Access</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Allow authorized healthcare providers to access historical AI assessments for review.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={clinicianAccess} onChange={() => setClinicianAccess(!clinicianAccess)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Opt-Out of Telemetry Logs</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Stop storing model input logs. Assessments will be deleted instantly after exit.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={optOutTelemetry} onChange={() => setOptOutTelemetry(!optOutTelemetry)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-6 border-t border-slate-100">
            <button className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-all cursor-pointer">
              📥 Export Diagnostic Data
            </button>
            <button className="px-4 py-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all cursor-pointer">
              🗑️ Clear Assessment History
            </button>
          </div>
        </div>
      )}
      {/* Mental Wellness & Behavioral Explainability */}
      <div className="mt-10 glass-card p-6 sm:p-8 rounded-2xl border border-teal-100 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Brain className="text-teal-600" size={20} /> MindTrack Mental Wellness Explainability
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{mentalWellness.sleepSummary}</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-extrabold self-start sm:self-auto">
            Wellness Index: {mentalWellness.overallWellnessScore}/100
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[mentalWellness.stressBurnout, mentalWellness.anxietyIndex, mentalWellness.moodBalance].map((dom) => (
            <div key={dom.title} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-bold text-sm text-slate-900">{dom.title}</h3>
                <span className="text-xs font-extrabold text-teal-700">{dom.score}% ({dom.level})</span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 mb-2">{dom.predictionMethod}</p>
              <div className="space-y-1.5 mb-3">
                {dom.contributingFactors.map((f, idx) => (
                  <div key={idx} className="text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-slate-700 font-medium">{f.name}</span>
                    <span className={`font-bold shrink-0 ${f.weight > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {f.weight > 0 ? `+${f.weight}` : f.weight} pts
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-auto text-[11px] text-slate-500 leading-relaxed">{dom.limitations}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
