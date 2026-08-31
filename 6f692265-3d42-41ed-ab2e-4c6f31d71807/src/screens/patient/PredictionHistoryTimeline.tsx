import React from 'react';
import { ArrowLeft, Calendar, ChevronRight, Activity } from 'lucide-react';
export function PredictionHistoryTimeline() {
  const history = [
  {
    id: 1,
    date: 'Today, 10:30 AM',
    condition: 'Migraine with Aura',
    confidence: 87,
    status: 'Consultation Pending'
  },
  {
    id: 2,
    date: 'Sep 12, 2023',
    condition: 'Seasonal Allergies',
    confidence: 94,
    status: 'Resolved'
  },
  {
    id: 3,
    date: 'Jun 05, 2023',
    condition: 'Mild Dehydration',
    confidence: 82,
    status: 'Resolved'
  }];

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">History</h1>
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <Calendar size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pb-8">
          {history.map((item, index) =>
          <div key={item.id} className="relative pl-6">
              {/* Timeline Dot */}
              <div
              className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${index === 0 ? 'bg-brand-blue shadow-[0_0_0_4px_rgba(59,130,246,0.2)]' : 'bg-slate-300'}`}>
            </div>

              <p className="text-xs font-bold text-slate-500 mb-2">
                {item.date}
              </p>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${index === 0 ? 'bg-brand-blue/10 text-brand-blue' : 'bg-slate-100 text-slate-500'}`}>
                    
                      <Activity size={16} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-brand-dark">
                        {item.condition}
                      </h3>
                      <p className="text-[10px] text-slate-500">
                        {item.confidence}% AI Confidence
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <span
                  className={`text-[10px] font-bold px-2 py-1 rounded-full ${index === 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  
                    {item.status}
                  </span>
                  <button className="text-xs font-bold text-brand-blue flex items-center">
                    View <ChevronRight size={14} className="ml-0.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>);

}