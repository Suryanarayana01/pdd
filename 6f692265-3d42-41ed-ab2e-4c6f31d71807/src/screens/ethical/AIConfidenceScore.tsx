import React from 'react';
import { ArrowLeft, Info, Brain, Activity, Database } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { ProgressRing } from '../../components/ds/ProgressRing';
export function AIConfidenceScore() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Confidence Score</h1>
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-brand-blue">
          <Info size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="flex flex-col items-center mb-8">
          <ProgressRing
            progress={87}
            size={160}
            strokeWidth={12}
            color="#14B8A6"
            className="mb-4">
            
            <div className="flex flex-col items-center">
              <span className="text-4xl font-bold text-brand-dark">87%</span>
              <span className="text-xs text-slate-500 font-medium">
                Confidence
              </span>
            </div>
          </ProgressRing>
          <h2 className="text-xl font-bold text-brand-dark">High Confidence</h2>
          <p className="text-sm text-slate-500 text-center mt-2 px-4">
            The AI is highly confident in this prediction based on the strong
            correlation of your symptoms with historical data.
          </p>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Score Breakdown
        </h3>
        <div className="space-y-3 mb-8">
          <Card className="p-4 flex items-center">
            <div className="w-10 h-10 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center mr-4 shrink-0">
              <Activity size={18} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <h4 className="text-sm font-bold text-brand-dark">
                  Symptom Match
                </h4>
                <span className="text-xs font-bold text-brand-blue">92%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-blue w-[92%]"></div>
              </div>
            </div>
          </Card>

          <Card className="p-4 flex items-center">
            <div className="w-10 h-10 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mr-4 shrink-0">
              <Database size={18} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <h4 className="text-sm font-bold text-brand-dark">
                  Data Quality
                </h4>
                <span className="text-xs font-bold text-brand-teal">85%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-teal w-[85%]"></div>
              </div>
            </div>
          </Card>

          <Card className="p-4 flex items-center">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center mr-4 shrink-0">
              <Brain size={18} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <h4 className="text-sm font-bold text-brand-dark">
                  Model Certainty
                </h4>
                <span className="text-xs font-bold text-amber-500">84%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-400 w-[84%]"></div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>);

}