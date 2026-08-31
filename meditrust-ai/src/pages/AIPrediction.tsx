import { Link, Navigate } from 'react-router-dom';
import { BrainCircuit, ChevronRight, Activity, Heart, Droplet } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import type { RiskPrediction } from '../context/HealthContext';

const RiskCard = ({ title, prediction, icon: Icon }: { title: string, prediction: RiskPrediction, icon: any }) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-green-100 text-green-700 border-green-200';
      case 'Medium': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'High': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="glass-card p-6 rounded-2xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-100">
            <Icon size={20} />
          </div>
          <h3 className="font-bold text-lg text-slate-900">{title}</h3>
        </div>
        <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getLevelColor(prediction.riskLevel)}`}>
          {prediction.riskLevel} Risk
        </span>
      </div>
      
      <div className="flex items-end gap-2 mb-4">
        <span className="text-4xl font-extrabold text-slate-900">{prediction.riskPercentage}%</span>
        <span className="text-sm text-slate-500 mb-1">probability</span>
      </div>
      
      <p className="text-sm text-slate-600 flex-grow">{prediction.primaryInsight}</p>
      
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
        <span className="text-slate-500">AI Confidence</span>
        <span className="font-bold text-slate-900">{prediction.confidenceScore}%</span>
      </div>
    </div>
  );
};

export default function AIPrediction() {
  const { predictionResults } = useHealthContext();

  if (!predictionResults) {
    return <Navigate to="/assessment" />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-sm font-medium mb-4">
          <BrainCircuit size={16} /> Analysis Complete
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Your AI Health Prediction</h1>
        <p className="text-slate-600 mt-2 max-w-2xl mx-auto">Based on your recent assessment, our predictive model has analyzed your risk factors across three major categories.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <RiskCard title="Diabetes Risk" prediction={predictionResults.diabetes} icon={Droplet} />
        <RiskCard title="Hypertension Risk" prediction={predictionResults.hypertension} icon={Activity} />
        <RiskCard title="Heart Disease Risk" prediction={predictionResults.heartDisease} icon={Heart} />
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden shadow-2xl shadow-slate-900/20">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-teal-500 rounded-full blur-3xl opacity-20" />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-4">Don't just look at the numbers. Understand them.</h2>
          <p className="text-slate-300 mb-8 max-w-2xl mx-auto">MediTrust AI provides full transparency into how these predictions were calculated. Explore your personalized contributing factors.</p>
          <Link to="/explain-ai" className="inline-flex items-center px-8 py-4 bg-teal-500 text-white font-medium rounded-xl hover:bg-teal-600 transition-colors shadow-lg shadow-teal-500/30">
            Open Explainable AI Dashboard <ChevronRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Educational Disclaimer Banner */}
      <div className="mt-8 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs text-center font-medium shadow-sm">
        ⚠️ <strong>Educational Disclaimer:</strong> This is an educational AI risk assessment tool for demonstration purposes only. It does not constitute formal medical diagnoses, clinical advice, or a substitute for professional healthcare. Consult a qualified healthcare provider for any medical concerns.
      </div>
    </div>
  );
}
