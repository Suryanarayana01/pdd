import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, ChevronRight, FileText, Stethoscope } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
import { ProgressRing } from '../../components/ds/ProgressRing';
import { AIIndicator } from '../../components/ds/AIIndicator';
import { useHealthContext } from '../../context/HealthContext';

export function PredictionResult() {
  const navigate = useNavigate();
  const { predictionResults } = useHealthContext();

  if (!predictionResults) {
    return (
      <div className="w-full h-full bg-brand-surface flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle size={48} className="text-slate-300 mb-4 animate-bounce" />
        <h2 className="text-lg font-bold text-brand-dark mb-2">No Prediction Data</h2>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">Please complete a health check assessment to generate AI prediction reports.</p>
        <Button onClick={() => navigate('/assessment')}>Take Health Check</Button>
      </div>
    );
  }

  // Find the primary condition (the one with the highest risk percentage)
  const conditions = [
    { name: 'Type 2 Diabetes', val: predictionResults.diabetes },
    { name: 'Hypertension', val: predictionResults.hypertension },
    { name: 'Heart Disease', val: predictionResults.heartDisease }
  ];
  const primary = conditions.reduce((prev, current) => (prev.val.riskPercentage > current.val.riskPercentage) ? prev : current);

  const getAlertStyle = (level: string) => {
    switch (level) {
      case 'High': return { badge: 'HIGH RISK', border: 'border-red-200 bg-red-50/50', iconBg: 'bg-red-100 text-red-600' };
      case 'Medium': return { badge: 'MODERATE RISK', border: 'border-amber-250 bg-amber-50/30', iconBg: 'bg-amber-100 text-amber-600' };
      default: return { badge: 'LOW RISK', border: 'border-green-200 bg-green-50/30', iconBg: 'bg-green-100 text-green-600' };
    }
  };

  const alertStyle = getAlertStyle(primary.val.riskLevel);

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/patient')}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">AI Report</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-6">
        
        {/* Main Result Card */}
        <Card className={`p-5 border-2 relative overflow-hidden ${alertStyle.border}`}>
          <div className="absolute top-0 right-0 bg-slate-900/10 text-brand-dark text-[9px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-inherit">
            {alertStyle.badge}
          </div>

          <div className="flex items-start mb-6 mt-2">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 shrink-0 ${alertStyle.iconBg}`}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">
                Primary Finding
              </p>
              <h2 className="text-lg font-bold text-brand-dark leading-tight">
                {primary.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex-1 mr-4">
              <div className="flex items-center mb-1">
                <AIIndicator size="sm" className="mr-1.5" />
                <span className="text-xs font-bold text-brand-dark">
                  AI Confidence
                </span>
              </div>
              <p className="text-[9px] text-slate-500 leading-normal font-medium">
                {primary.val.confidenceScore}% probability matched across model parameters.
              </p>
            </div>
            <ProgressRing
              progress={primary.val.confidenceScore}
              size={52}
              strokeWidth={4.5}
              color="#0D9488"
            >
              <span className="text-xs font-extrabold text-brand-dark">{primary.val.confidenceScore}%</span>
            </ProgressRing>
          </div>
        </Card>

        {/* Contributing Factors */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Top Contributing Factors
          </h3>
          <Card className="p-0 overflow-hidden bg-white border border-slate-100 shadow-sm">
            {primary.val.contributingFactors.map((factor, index) => (
              <div key={index} className="p-4 border-b border-slate-100 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">
                  {factor.name}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] text-slate-400 font-bold">{factor.weight > 0 ? `+${factor.weight}` : factor.weight}</span>
                  <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ 
                        backgroundColor: factor.color, 
                        width: `${Math.min(100, Math.max(10, Math.abs(factor.weight) * 3))}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
            <div 
              className="p-4 flex justify-between items-center bg-brand-blue/5 cursor-pointer hover:bg-brand-blue/10 transition-colors"
              onClick={() => navigate('/explain-ai')}
            >
              <span className="text-xs font-bold text-brand-blue flex items-center">
                <FileText size={15} className="mr-2" /> View Explainable AI Report
              </span>
              <ChevronRight size={15} className="text-brand-blue" />
            </div>
          </Card>
        </div>

        {/* Medical Consultation Call Action */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Recommended Action
          </h3>
          <Card className="p-4 flex items-center border-l-4 border-l-brand-teal bg-white">
            <div className="w-10 h-10 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mr-4 shrink-0">
              <Stethoscope size={20} />
            </div>
            <div className="flex-1 mr-2">
              <h4 className="text-xs font-bold text-brand-dark mb-0.5">
                Consult a Doctor
              </h4>
              <p className="text-[9px] text-slate-500 font-semibold leading-relaxed">
                Connect with Dr. Rajesh Kumar or Dr. Anika Verma.
              </p>
            </div>
            <Button 
              size="sm" 
              className="px-4 py-2 text-xs font-bold"
              onClick={() => navigate('/consultation/doctors')}
            >
              Book
            </Button>
          </Card>
        </div>

        {/* Diagnostic Disclaimer Banner */}
        <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 text-[10px] text-amber-800 leading-relaxed font-semibold">
          ⚠️ <strong>Medical Disclaimer:</strong> AI confidence reflects how strongly the model's inputs support this prediction. It is not a medical diagnosis. Consult a qualified physician for clinical advice.
        </div>

      </div>
    </div>
  );
}