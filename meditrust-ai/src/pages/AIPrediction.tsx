import { Link, Navigate } from 'react-router-dom';
import { BrainCircuit, ChevronRight, Activity, Heart, Droplet, Brain, ShieldCheck, Wind, FileDown, LayoutDashboard, AlertTriangle, type LucideIcon } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import type { RiskPrediction } from '../context/HealthContext';
import { getAllDiseaseEntries, type DiseaseKey } from '../utils/mockAIEngine';

const RiskCard = ({ title, prediction, icon: Icon }: { title: string, prediction: RiskPrediction, icon: LucideIcon }) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'High': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const rec = (prediction as unknown as { recommendation?: string }).recommendation;

  return (
    <div className="glass-card p-6 rounded-2xl flex flex-col h-full shadow-sm border border-slate-200/80">
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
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
      
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-4xl font-extrabold text-slate-900">{prediction.riskPercentage}%</span>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estimated Risk</span>
      </div>
      
      <p className="text-xs text-slate-600 mb-4 leading-relaxed font-medium">{prediction.primaryInsight}</p>
      
      {/* Contributing Factors Quick List */}
      <div className="mb-4 space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
        <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Influential Factors:</p>
        {prediction.contributingFactors.slice(0, 3).map((f, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: f.color }}></span>
              {f.name}
            </span>
            <span className={`font-bold text-[11px] ${f.weight > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {f.weight > 0 ? `+${f.weight}` : f.weight} pts
            </span>
          </div>
        ))}
      </div>

      {/* Practical Health Recommendation */}
      {rec && (
        <div className="mb-4 p-3 rounded-xl bg-teal-50/70 border border-teal-100 text-teal-900 text-xs leading-relaxed">
          <strong>Guideline Recommendation:</strong> {rec}
        </div>
      )}
      
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">
          {prediction.confidenceScore > 0 ? 'Model Test Accuracy' : 'Estimation Basis'}
        </span>
        <span className="font-bold text-slate-800">
          {prediction.confidenceScore > 0 ? `${prediction.confidenceScore}% (Benchmark)` : 'Clinical Guideline'}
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

  const diseases = getAllDiseaseEntries(predictionResults, assessmentData);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold mb-4">
          <BrainCircuit size={16} /> Analysis Complete
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          AI Risk Prediction Results
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl mx-auto text-sm">
          Calculated across {diseases.length} health condition profiles from your submitted clinical metrics. Review your estimated risk levels and influential contributing factors below.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {diseases.map((d) => (
          <RiskCard key={d.key} title={d.title} prediction={d.prediction} icon={DISEASE_ICONS[d.key]} />
        ))}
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
