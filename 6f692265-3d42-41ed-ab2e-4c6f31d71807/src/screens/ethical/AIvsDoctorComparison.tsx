import React from 'react';
import { ArrowLeft, Stethoscope, Brain, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function AIvsDoctorComparison() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">AI vs Doctor</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold text-brand-dark mb-2">
            Diagnostic Agreement
          </h2>
          <p className="text-sm text-slate-500">
            Comparing AI predictions with final doctor diagnoses across the
            platform.
          </p>
        </div>

        <Card className="p-6 mb-8 bg-gradient-to-br from-brand-dark to-slate-800 text-white border-none">
          <div className="flex justify-between items-center mb-6">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-brand-teal/20 flex items-center justify-center mb-2">
                <Brain size={24} className="text-brand-tealLight" />
              </div>
              <span className="text-xs font-medium">AI Model</span>
            </div>

            <div className="flex flex-col items-center px-4">
              <span className="text-3xl font-bold text-emerald-400 mb-1">
                92%
              </span>
              <span className="text-[10px] uppercase tracking-wider opacity-80">
                Agreement Rate
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-brand-blue/20 flex items-center justify-center mb-2">
                <Stethoscope size={24} className="text-brand-blueLight" />
              </div>
              <span className="text-xs font-medium">Doctors</span>
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-xs leading-relaxed">
              In 92% of cases, the doctor's final diagnosis matches the AI's
              primary or secondary prediction.
            </p>
          </div>
        </Card>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Recent Case Studies
        </h3>
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-500">
                Case #8923
              </span>
              <span className="flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <CheckCircle2 size={12} className="mr-1" /> MATCH
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-slate-500 mb-1">AI Prediction</p>
                <p className="text-sm font-bold text-brand-dark">
                  Migraine with Aura
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 mb-1">
                  Doctor Diagnosis
                </p>
                <p className="text-sm font-bold text-brand-dark">
                  Migraine with Aura
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-500">
                Case #8924
              </span>
              <span className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                PARTIAL MATCH
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-slate-500 mb-1">
                  AI Prediction (Primary)
                </p>
                <p className="text-sm font-bold text-brand-dark">
                  Viral Pharyngitis
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 mb-1">
                  Doctor Diagnosis
                </p>
                <p className="text-sm font-bold text-brand-dark">
                  Strep Throat
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>);

}