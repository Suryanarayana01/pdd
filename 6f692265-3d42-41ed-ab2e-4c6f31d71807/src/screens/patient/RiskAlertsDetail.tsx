import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Heart, Activity, Droplet } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { useHealthContext } from '../../context/HealthContext';

export function RiskAlertsDetail() {
  const navigate = useNavigate();
  const { predictionResults } = useHealthContext();

  const getAlertLevelInfo = (level: string) => {
    switch (level) {
      case 'High': return { badge: 'High Risk', bg: 'bg-red-50 border-red-150', text: 'text-red-700' };
      case 'Medium': return { badge: 'Medium Risk', bg: 'bg-amber-50 border-amber-150', text: 'text-amber-700' };
      default: return { badge: 'Low Risk', bg: 'bg-green-50 border-green-150', text: 'text-green-700' };
    }
  };

  const getActionRecommendation = (condition: string, level: string) => {
    if (level === 'High') {
      return `Emergency medical evaluation suggested. Book a chat consultation with Dr. Rajesh Kumar or Dr. Anika Verma within 24 hours.`;
    }
    if (level === 'Medium') {
      return `Consultation recommended. Book an appointment with a general physician within 7 days. Monitor symptoms regularly.`;
    }
    return `Preserve current physical routine. Repeat health assessment in 30 days to log trend history.`;
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Active Risk Alerts</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-5">
        
        {predictionResults ? (
          <>
            {/* Cardiovascular Risk Alert */}
            <Card className="p-4 bg-white border border-slate-100 shadow-sm">
              <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center mr-2.5">
                    <Heart size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">Cardiovascular Risk</h3>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getAlertLevelInfo(predictionResults.heartDisease.riskLevel).bg} ${getAlertLevelInfo(predictionResults.heartDisease.riskLevel).text}`}>
                  {getAlertLevelInfo(predictionResults.heartDisease.riskLevel).badge}
                </span>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">AI Findings</p>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-0.5">
                    {predictionResults.heartDisease.primaryInsight}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Recommended Action</p>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-0.5">
                    {getActionRecommendation('Heart', predictionResults.heartDisease.riskLevel)}
                  </p>
                </div>
              </div>
            </Card>

            {/* Metabolic Status / Diabetes Alert */}
            <Card className="p-4 bg-white border border-slate-100 shadow-sm">
              <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center mr-2.5">
                    <Activity size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">Metabolic Status (Diabetes)</h3>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getAlertLevelInfo(predictionResults.diabetes.riskLevel).bg} ${getAlertLevelInfo(predictionResults.diabetes.riskLevel).text}`}>
                  {getAlertLevelInfo(predictionResults.diabetes.riskLevel).badge}
                </span>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">AI Findings</p>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-0.5">
                    {predictionResults.diabetes.primaryInsight}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Recommended Action</p>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-0.5">
                    {getActionRecommendation('Diabetes', predictionResults.diabetes.riskLevel)}
                  </p>
                </div>
              </div>
            </Card>

            {/* Hypertension Alert */}
            <Card className="p-4 bg-white border border-slate-100 shadow-sm">
              <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center mr-2.5">
                    <Droplet size={16} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">Hypertension Risk</h3>
                </div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getAlertLevelInfo(predictionResults.hypertension.riskLevel).bg} ${getAlertLevelInfo(predictionResults.hypertension.riskLevel).text}`}>
                  {getAlertLevelInfo(predictionResults.hypertension.riskLevel).badge}
                </span>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">AI Findings</p>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-0.5">
                    {predictionResults.hypertension.primaryInsight}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Recommended Action</p>
                  <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-0.5">
                    {getActionRecommendation('Hypertension', predictionResults.hypertension.riskLevel)}
                  </p>
                </div>
              </div>
            </Card>
          </>
        ) : (
          <Card className="p-6 text-center border-dashed border-2 border-slate-200">
            <p className="text-xs text-slate-400 font-bold">No active risks calculated yet.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
