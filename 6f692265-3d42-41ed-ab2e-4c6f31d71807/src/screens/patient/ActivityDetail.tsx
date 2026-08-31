import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, HelpCircle } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { useHealthContext } from '../../context/HealthContext';

export function ActivityDetail() {
  const navigate = useNavigate();
  const { assessmentData } = useHealthContext();

  const freq = assessmentData ? assessmentData.exerciseFrequency : 'Weekly';

  const getActivityRating = (f: string) => {
    switch (f) {
      case 'Daily': return { label: 'Optimal Activity', desc: 'Active every day. Outstanding cardiovascular conditioning.', color: 'text-green-700 bg-green-50 border-green-200' };
      case 'Weekly': return { label: 'Moderate Activity', desc: 'Active multiple times a week. Good baseline fitness.', color: 'text-brand-teal bg-teal-50 border-teal-200' };
      case 'Occasionally': return { label: 'Light Activity', desc: 'Irregular exercise routine. Consider increasing parameters.', color: 'text-amber-700 bg-amber-50 border-amber-200' };
      default: return { label: 'Sedentary Lifestyle', desc: 'No scheduled exercise. Higher metabolic risk profile.', color: 'text-rose-700 bg-rose-50 border-rose-200' };
    }
  };

  const rating = getActivityRating(freq);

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
        <h1 className="text-lg font-bold text-brand-dark">Activity Level</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-6">
        
        {/* Core Value */}
        <div className="flex flex-col items-center py-6 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-3 shrink-0">
            <TrendingUp size={28} />
          </div>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Exercise Frequency</p>
          <h2 className="text-3xl font-extrabold text-brand-dark mb-2">{freq}</h2>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${rating.color} uppercase tracking-wide`}>
            {rating.label}
          </span>
        </div>

        {/* Dynamic details */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Analysis</h3>
          <Card className="p-4 bg-white">
            <p className="text-xs text-slate-600 font-semibold leading-relaxed">
              {rating.desc}
            </p>
          </Card>
        </div>

        {/* Guidance */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Weekly Guidelines</h3>
          <Card className="p-4 bg-white space-y-3">
            <div className="flex items-start">
              <div className="w-1.5 h-1.5 bg-brand-teal rounded-full mt-1.5 mr-2 shrink-0"></div>
              <p className="text-[10px] text-slate-600 font-semibold leading-relaxed">
                Aim for at least 150 minutes of moderate aerobic activity (e.g. brisk walking) or 75 minutes of vigorous activity weekly.
              </p>
            </div>
            <div className="flex items-start">
              <div className="w-1.5 h-1.5 bg-brand-teal rounded-full mt-1.5 mr-2 shrink-0"></div>
              <p className="text-[10px] text-slate-600 font-semibold leading-relaxed">
                Include strength conditioning targeting major muscle groups at least twice a week.
              </p>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
