import { Link, Navigate } from 'react-router-dom';
import { BrainCircuit, ChevronRight, Activity, Heart, Droplet, Brain, ShieldCheck, Wind, FileDown, LayoutDashboard, AlertTriangle, PhoneCall, Info, type LucideIcon } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import type { AssessmentData, RiskPrediction } from '../context/HealthContext';
import { getAllDiseaseEntries, type DiseaseKey } from '../utils/mockAIEngine';
import { buildVitalInterpretations, evaluateEmergencyRedFlags, evaluateMentalWellness } from '../utils/clinicalEvaluation';

const getMethodBadgeStyle = (method?: string) => {
  if (method?.includes('ML Model')) {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }
  if (method?.includes('Clinical Guideline')) {
    return 'bg-sky-50 text-sky-700 border-sky-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

const RiskCard = ({ title, prediction, icon: Icon }: { title: string, prediction: RiskPrediction, icon: LucideIcon }) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'High': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const rec = prediction.recommendation;
  const methodLabel = prediction.predictionMethod || (prediction.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score');
  const missingList = prediction.missingMeasurements || [];

  return (
    <div className="glass-card p-6 rounded-2xl flex flex-col h-full shadow-sm border border-slate-200/80">
      <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-700 border border-slate-100">
            <Icon size={20} />
          </div>
          <h3 className="font-bold text-lg text-slate-900">{title}</h3>
        </div>
        <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getLevelColor(prediction.riskLevel)}`}>
          {prediction.riskLevel} Risk
        </span>
      </div>

      {/* Methodology & Experimental Status Tag */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border ${getMethodBadgeStyle(methodLabel)}`}>
          {methodLabel}
        </span>
        {prediction.isExperimental !== false && (
          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-amber-50 text-amber-800 border border-amber-200">
            Experimental Screening
          </span>
        )}
      </div>

      {prediction.insufficientDataForReliableScreening && (
        <div className="mb-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-medium flex items-start gap-1.5">
          <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-600" />
          <span>Insufficient lab measurements provided for reliable clinical screening. Interpret score cautiously.</span>
        </div>
      )}

      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-4xl font-extrabold text-slate-900">{prediction.riskPercentage}%</span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {methodLabel.includes('ML') ? 'Calibrated Risk Score' : 'Screening Score'}
        </span>
      </div>

      <p className="text-xs text-slate-600 mb-4 leading-relaxed font-medium">{prediction.primaryInsight}</p>

      {/* Contributing Factors Quick List */}
      <div className="mb-4 space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
        <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Influential Factors:</p>
        {prediction.contributingFactors.slice(0, 3).map((f, i) => (
          <div key={i} className="flex items-center justify-between text-xs gap-2">
            <span className="text-slate-600 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: f.color }}></span>
              {f.name}
            </span>
            <span className={`font-bold text-[11px] shrink-0 ${f.weight > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {f.weight > 0 ? `+${f.weight}` : f.weight} pts
            </span>
          </div>
        ))}
      </div>

      {/* Missing Clinical Measurements */}
      {missingList.length > 0 && (
        <div className="mb-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600">
          <strong className="text-slate-700">Missing Measurements:</strong> {missingList.join(', ')}
        </div>
      )}

      {/* Practical Health Recommendation */}
      {rec && (
        <div className="mb-3 p-3 rounded-xl bg-teal-50/70 border border-teal-100 text-teal-900 text-xs leading-relaxed">
          <strong>Preventive Guidance:</strong> {rec}
        </div>
      )}

      {/* Clinical Limitations */}
      {prediction.clinicalLimitations && (
        <p className="mb-3 text-[11px] text-slate-500 leading-relaxed flex items-start gap-1">
          <Info size={12} className="shrink-0 mt-0.5 text-slate-400" />
          <span>{prediction.clinicalLimitations}</span>
        </p>
      )}

      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">
          {prediction.confidenceScore > 0 ? 'Synthetic Test Benchmark' : 'Validation Basis'}
        </span>
        <span className="font-bold text-slate-800">
          {prediction.confidenceScore > 0
            ? `${prediction.confidenceScore}% Acc${prediction.validationMetrics?.roc_auc ? ` (AUC ${prediction.validationMetrics.roc_auc})` : ''}`
            : 'Non-ML Rule Score'}
        </span>
      </div>
    </div>
  );
};

const DISEASE_ICONS: Record<DiseaseKey, LucideIcon> = {
  diabetes: Droplet,
  hypertension: Activity,
  heartDisease: Heart,
  stroke: Brain,
  kidneyDisease: ShieldCheck,
  respiratory: Wind,
};

export default function AIPrediction() {
  const { predictionResults, assessmentData } = useHealthContext();

  if (!predictionResults) {
    return <Navigate to="/assessment" />;
  }

  const emptyAssessment: AssessmentData = {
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
  const resolvedAssessment = assessmentData || emptyAssessment;
  const diseases = getAllDiseaseEntries(predictionResults, assessmentData ?? undefined);
  const emergency = predictionResults.emergencyEvaluation || evaluateEmergencyRedFlags(resolvedAssessment);
  const vitals = predictionResults.vitalInterpretations || buildVitalInterpretations(resolvedAssessment);
  const mentalWellness = predictionResults.mentalWellness || evaluateMentalWellness(resolvedAssessment);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Priority Emergency Safety Banner (112 India) */}
      {emergency.isEmergency && (
        <div className="mb-8 p-5 rounded-2xl bg-rose-600 text-white shadow-lg border border-rose-700 flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="p-3 rounded-xl bg-rose-700/80 shrink-0 self-start">
            <PhoneCall size={24} />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h2 className="text-lg font-extrabold tracking-tight">Urgent Medical Attention Recommended — Call {emergency.emergencyNumber} (India)</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-rose-700 text-xs font-extrabold uppercase">Priority Red-Flag Alert</span>
            </div>
            <p className="text-xs sm:text-sm text-rose-100 mb-2 leading-relaxed">{emergency.message}</p>
            <ul className="list-disc pl-5 text-xs text-white/95 space-y-1 font-medium">
              {emergency.alerts.map((alertText, idx) => (
                <li key={idx}>{alertText}</li>
              ))}
            </ul>
            {emergency.mentalHealthHelpline && (
              <p className="mt-2.5 text-xs font-bold bg-rose-800/80 border border-rose-400/50 rounded-lg px-3 py-2">
                24/7 Mental Health Crisis Helpline (India): Tele-MANAS {emergency.mentalHealthHelpline} / 1800-891-4416 (Free &amp; Confidential)
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold mb-4">
          <BrainCircuit size={16} /> Screening Analysis Complete
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          AI Risk Prediction Results
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl mx-auto text-sm">
          Calculated across {diseases.length} health condition profiles from your submitted clinical metrics. These experimental screening scores are informational and not medical diagnoses.
        </p>
      </div>

      {/* Clinical Measurement Interpretations Summary */}
      <div className="glass-card p-5 rounded-2xl border border-slate-200/80 mb-8">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Clinical Measurement Interpretations</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-800">BMI ({vitals.bmi !== null ? `${vitals.bmi.toFixed(1)} kg/m²` : 'N/A'})</p>
            <p className="text-teal-700 font-semibold mt-0.5">{vitals.bmiClassification.category}</p>
            <p className="text-slate-500 mt-1">{vitals.bmiClassification.source}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-800">Blood Pressure ({assessmentData?.bloodPressure || 'N/A'})</p>
            <p className="text-teal-700 font-semibold mt-0.5">{vitals.bloodPressure.category}</p>
            <p className="text-slate-500 mt-1">SYS: {vitals.bloodPressure.systolicStatus} | DIA: {vitals.bloodPressure.diastolicStatus}</p>
            <p className="text-slate-500 mt-0.5">{vitals.bloodPressure.repeatAdvice}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-800">{vitals.glucose.glucoseType} Glucose ({assessmentData?.bloodSugar || 'N/A'} mg/dL)</p>
            <p className="text-teal-700 font-semibold mt-0.5">{vitals.glucose.category}</p>
            <p className="text-slate-500 mt-1">Ref: {vitals.glucose.referenceRange}</p>
            <p className="text-slate-500 mt-0.5">HbA1c: {vitals.glucose.hba1cCategory}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="font-bold text-slate-800">Resting Heart Rate ({assessmentData?.heartRate || 'N/A'} bpm)</p>
            <p className="text-teal-700 font-semibold mt-0.5">{vitals.heartRate.category}</p>
            <p className="text-slate-500 mt-1">Ref: {vitals.heartRate.referenceRange}</p>
          </div>
        </div>

        {/* Clear distinction of prediction methodologies */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid sm:grid-cols-3 gap-2 text-[11px] text-slate-600">
          <div><span className="font-bold text-indigo-700">Experimental ML Model:</span> Calibrated Random Forest trained on synthetic 1,500-row cohort with TreeSHAP feature attribution.</div>
          <div><span className="font-bold text-sky-700">Clinical Guideline Estimate:</span> Threshold evaluation anchored to ACC/AHA, ADA, KDIGO, or GOLD reference criteria.</div>
          <div><span className="font-bold text-slate-800">Rule-Based Screening Score:</span> Transparent weighted risk points; not a statistically trained ML probability.</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {diseases.map((d) => (
          <RiskCard key={d.key} title={d.title} prediction={d.prediction} icon={DISEASE_ICONS[d.key]} />
        ))}
      </div>

      {/* Real-Time Mental Wellness & Behavioral Analysis Section */}
      <div className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Brain className="text-teal-600" size={22} /> Real-Time Mental Wellness &amp; Behavioral Screening
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{mentalWellness.sleepSummary}</p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-extrabold self-start sm:self-auto">
            Overall Mental Wellness Score: {mentalWellness.overallWellnessScore}/100
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[mentalWellness.stressBurnout, mentalWellness.anxietyIndex, mentalWellness.moodBalance].map((domain) => (
            <div key={domain.title} className="glass-card p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-2 pb-3 border-b border-slate-100">
                <h3 className="font-bold text-base text-slate-900">{domain.title}</h3>
                <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                  domain.level === 'High'
                    ? 'bg-rose-100 text-rose-800 border-rose-200'
                    : domain.level === 'Moderate'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                }`}>
                  {domain.level}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-teal-700 mb-2">{domain.predictionMethod}</p>
              <div className="text-3xl font-extrabold text-slate-900 mb-2">{domain.score}%</div>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">{domain.primaryInsight}</p>
              <div className="mb-3 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                {domain.contributingFactors.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] gap-2">
                    <span className="text-slate-700 font-medium">{f.name}</span>
                    <span className={`font-bold shrink-0 ${f.weight > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {f.weight > 0 ? `+${f.weight}` : f.weight} pts
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-auto p-2.5 rounded-xl bg-teal-50/70 border border-teal-100 text-teal-900 text-[11px] leading-relaxed">
                <strong>Guidance:</strong> {domain.recommendation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Banner to Explainable AI & Reports */}
      <div className="bg-slate-900 rounded-3xl p-8 md:p-10 text-center relative overflow-hidden shadow-xl mb-8">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-teal-500 rounded-full blur-3xl opacity-20" />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-3">Explainable AI & Transparent Factor Weights</h2>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto text-sm">
            Understand exactly why each factor contributed to your risk score, explore demographic analysis, and download your comprehensive health report.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/explain-ai"
              className="inline-flex items-center px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-teal-500/30 text-sm"
            >
              Open Explainable AI Dashboard <ChevronRight className="ml-2 w-4 h-4" />
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-xl transition-colors text-sm"
            >
              <FileDown className="mr-2 w-4 h-4" /> Download Health Report PDF
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition-colors text-sm"
            >
              <LayoutDashboard className="mr-2 w-4 h-4" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      {/* Educational Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs text-center font-medium shadow-sm flex items-center justify-center gap-2">
        <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
        <span>
          <strong>Educational Estimate:</strong> These predictions are derived from benchmark prototype machine learning weights for educational evaluation. They do not constitute formal medical diagnoses or clinical prescriptions. Always seek advice from a certified healthcare professional.
        </span>
      </div>
    </div>
  );
}
