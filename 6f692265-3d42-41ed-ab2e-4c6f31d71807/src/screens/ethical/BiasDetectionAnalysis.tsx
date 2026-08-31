import React from 'react';
import { ArrowLeft, Users, AlertTriangle } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function BiasDetectionAnalysis() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Bias Analysis</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start mb-6">
          <Users size={20} className="text-emerald-600 mt-0.5 mr-3 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-emerald-800 mb-1">
              Fairness Metrics Passed
            </h4>
            <p className="text-xs text-emerald-700/80 leading-relaxed">
              Model performance variance across demographic groups is within the
              acceptable threshold (&lt;2%).
            </p>
          </div>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Accuracy by Age Group
        </h3>
        <Card className="p-5 mb-6">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">18-35 years</span>
                <span className="font-bold text-brand-dark">95.2%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-blue w-[95.2%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">36-50 years</span>
                <span className="font-bold text-brand-dark">94.8%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-blue w-[94.8%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">51-65 years</span>
                <span className="font-bold text-brand-dark">93.5%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-blue w-[93.5%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-600">65+ years</span>
                <span className="font-bold text-brand-dark">91.2%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-400 w-[91.2%]"></div>
              </div>
            </div>
          </div>
        </Card>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Accuracy by Gender
        </h3>
        <Card className="p-5 mb-6">
          <div className="flex items-end justify-around h-32 mb-2">
            <div className="flex flex-col items-center w-1/3">
              <span className="text-xs font-bold text-brand-dark mb-2">
                94.1%
              </span>
              <div className="w-12 bg-brand-teal rounded-t-md h-[94%]"></div>
              <span className="text-xs text-slate-500 mt-2">Male</span>
            </div>
            <div className="flex flex-col items-center w-1/3">
              <span className="text-xs font-bold text-brand-dark mb-2">
                93.8%
              </span>
              <div className="w-12 bg-brand-teal rounded-t-md h-[93.8%]"></div>
              <span className="text-xs text-slate-500 mt-2">Female</span>
            </div>
          </div>
        </Card>
      </div>
    </div>);

}