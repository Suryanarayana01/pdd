import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertTriangle, Lightbulb, Calendar } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { ProgressRing } from '../../components/ds/ProgressRing';
import { useHealthContext } from '../../context/HealthContext';

export function HealthScoreDetail() {
  const navigate = useNavigate();
  const { predictionResults } = useHealthContext();

  const avgRisk = predictionResults 
    ? Math.round((predictionResults.diabetes.riskPercentage + predictionResults.hypertension.riskPercentage + predictionResults.heartDisease.riskPercentage) / 3)
    : null;
    
  const healthScore = avgRisk !== null ? 100 - avgRisk : null;

  const getHealthStatus = (score: number | null) => {
    if (score === null) return { label: 'No Data', desc: 'No assessment completed yet.', color: 'text-slate-500', bg: 'bg-slate-50', ringColor: '#94a3b8' };
    if (score >= 90) return { label: 'Excellent', desc: 'Your metrics indicate ideal physical parameters.', color: 'text-teal-700', bg: 'bg-teal-50/50', ringColor: '#0D9488' };
    if (score >= 80) return { label: 'Good', desc: 'Most metrics are stable and within healthy ranges.', color: 'text-emerald-700', bg: 'bg-emerald-50/50', ringColor: '#10B981' };
    if (score >= 70) return { label: 'Fair', desc: 'Some parameters exceed references. Action suggested.', color: 'text-amber-700', bg: 'bg-amber-50/50', ringColor: '#F59E0B' };
    return { label: 'Needs Attention', desc: 'Vitals suggest elevated systemic stress. Consult a doctor.', color: 'text-rose-700', bg: 'bg-rose-50/50', ringColor: '#F43F5E' };
  };

  const status = getHealthStatus(healthScore);

  // Dynamic factors list based on mock engine output
  const hasDiabetesRisk = predictionResults && predictionResults.diabetes.riskPercentage > 50;
  const hasBPWarning = predictionResults && predictionResults.hypertension.riskPercentage > 50;
  const hasHeartWarning = predictionResults && predictionResults.heartDisease.riskPercentage > 50;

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
        <h1 className="text-lg font-bold text-brand-dark">Health Score</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-6">
        
        {/* Score Ring Display */}
        <div className="flex flex-col items-center py-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <ProgressRing
            progress={healthScore || 0}
            size={140}
            strokeWidth={10}
            color={status.ringColor}
            className="mb-4"
          >
            <div className="flex flex-col items-center">
              <span className="text-3xl font-extrabold text-brand-dark">
                {healthScore !== null ? healthScore : '--'}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Score
              </span>
            </div>
          </ProgressRing>
          <h2 className={`text-xl font-bold ${status.color}`}>{status.label}</h2>
          <p className="text-xs text-slate-500 mt-1 text-center font-medium leading-relaxed max-w-[240px]">
            {status.desc}
          </p>
        </div>

        {/* Dynamic Factors */}
        {predictionResults ? (
          <>
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Key Factors</h3>
              <div className="space-y-3">
                {/* Positive Factors */}
                <Card className="p-4 border-l-4 border-l-emerald-500 bg-emerald-50/20">
                  <div className="flex items-start">
                    <CheckCircle2 size={16} className="text-emerald-500 mr-3 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 mb-1">Protective Parameters</h4>
                      <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                        {!hasDiabetesRisk ? '• Fasting glucose values are well-regulated. ' : ''}
                        {!hasBPWarning ? '• Arterial pressure reading is optimal. ' : ''}
                        {predictionResults.diabetes.contributingFactors.some(f => f.name === 'Activity Level' && f.weight < 0) 
                          ? '• Active exercise frequency is serving as a strong cardio-metabolic protectant.' 
                          : ''}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Risks Factors */}
                {(hasDiabetesRisk || hasBPWarning || hasHeartWarning) && (
                  <Card className="p-4 border-l-4 border-l-rose-500 bg-rose-50/20">
                    <div className="flex items-start">
                      <AlertTriangle size={16} className="text-rose-500 mr-3 mt-0.5 shrink-0" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 mb-1">Elevated Risk Elements</h4>
                        <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                          {hasBPWarning && '• High blood pressure readings are straining the vascular network. '}
                          {hasDiabetesRisk && '• Elevated sugar values indicate insulin stress. '}
                          {hasHeartWarning && '• Compounding risk parameters detected. Physician consult suggested.'}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Recommendations</h3>
              <Card className="p-4 space-y-3 bg-white">
                <div className="flex items-start">
                  <Lightbulb size={16} className="text-amber-500 mr-3 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">
                    {hasBPWarning 
                      ? 'Reduce sodium intake to under 1,500 mg per day. Practice mindfulness or breathing drills to lower blood pressure.' 
                      : 'Maintain a low-sodium, heart-healthy dietary plan.'}
                  </p>
                </div>
                <div className="flex items-start">
                  <Lightbulb size={16} className="text-amber-500 mr-3 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">
                    {hasDiabetesRisk 
                      ? 'Limit simple carbohydrates and processed sugar. Opt for fiber-rich complex grains.' 
                      : 'Focus on healthy nutrition to preserve current glucose parameters.'}
                  </p>
                </div>
              </Card>
            </div>

            <div className="flex items-center justify-center text-[10px] text-slate-400 font-semibold">
              <Calendar size={12} className="mr-1.5" /> Last Assessment: {predictionResults.dateGenerated}
            </div>
          </>
        ) : (
          <Card className="p-6 text-center bg-white border-dashed border-2 border-slate-200">
            <p className="text-xs text-slate-500 font-bold mb-2">No score details available.</p>
            <p className="text-[10px] text-slate-400 mb-4">Complete an assessment to analyze your metrics.</p>
            <button 
              className="px-4 py-2 bg-brand-blue text-white rounded-xl text-xs font-bold"
              onClick={() => navigate('/assessment')}
            >
              Start Now
            </button>
          </Card>
        )}
      </div>
    </div>
  );
}
