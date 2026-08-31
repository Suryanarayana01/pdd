import React, { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function ConsentManagement() {
  const [toggles, setToggles] = useState({
    ai: true,
    research: false,
    doctors: true,
    marketing: false
  });
  const toggle = (key: keyof typeof toggles) => {
    setToggles({
      ...toggles,
      [key]: !toggles[key]
    });
  };
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">
          Consent Management
        </h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="mb-6">
          <p className="text-sm text-slate-600 leading-relaxed">
            Control exactly how your data is used. You can revoke consent at any
            time without affecting your core account access.
          </p>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex justify-between items-start mb-2">
              <div className="pr-4">
                <h3 className="text-sm font-bold text-brand-dark mb-1">
                  AI Processing (Required)
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Allow MediTrust AI to process your symptoms to generate
                  predictions.
                </p>
              </div>
              <div
                className={`w-12 h-6 rounded-full p-1 transition-colors ${toggles.ai ? 'bg-brand-teal' : 'bg-slate-300'}`}
                onClick={() => toggle('ai')}>
                
                <div
                  className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${toggles.ai ? 'translate-x-6' : 'translate-x-0'}`}>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex justify-between items-start mb-2">
              <div className="pr-4">
                <h3 className="text-sm font-bold text-brand-dark mb-1">
                  Doctor Access
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Allow doctors you consult with to view your full AI prediction
                  history.
                </p>
              </div>
              <div
                className={`w-12 h-6 rounded-full p-1 transition-colors ${toggles.doctors ? 'bg-brand-teal' : 'bg-slate-300'}`}
                onClick={() => toggle('doctors')}>
                
                <div
                  className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${toggles.doctors ? 'translate-x-6' : 'translate-x-0'}`}>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex justify-between items-start mb-2">
              <div className="pr-4">
                <h3 className="text-sm font-bold text-brand-dark mb-1">
                  Medical Research
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Allow your anonymized data to be used to improve future AI
                  models.
                </p>
              </div>
              <div
                className={`w-12 h-6 rounded-full p-1 transition-colors ${toggles.research ? 'bg-brand-teal' : 'bg-slate-300'}`}
                onClick={() => toggle('research')}>
                
                <div
                  className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${toggles.research ? 'translate-x-6' : 'translate-x-0'}`}>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200">
          <button className="w-full py-3 text-rose-500 font-bold text-sm border border-rose-200 rounded-xl hover:bg-rose-50 transition-colors">
            Delete My Account & Data
          </button>
        </div>
      </div>
    </div>);

}