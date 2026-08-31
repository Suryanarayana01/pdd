import React from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Database,
  Activity,
  AlertCircle } from
'lucide-react';
import { Card } from '../../components/ds/Card';
import { ProgressRing } from '../../components/ds/ProgressRing';
export function TransparencyDashboard() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">
          Model Transparency
        </h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-brand-dark mb-1">
            MediTrust Core v2.4
          </h2>
          <p className="text-sm text-slate-500">Last updated: Oct 15, 2023</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 flex flex-col items-center text-center">
            <ProgressRing
              progress={94}
              size={60}
              strokeWidth={5}
              color="#14B8A6"
              className="mb-2">
              
              <span className="text-sm font-bold text-brand-dark">94%</span>
            </ProgressRing>
            <p className="text-xs font-bold text-brand-dark">Accuracy</p>
            <p className="text-[10px] text-slate-500">Global average</p>
          </Card>
          <Card className="p-4 flex flex-col items-center text-center">
            <ProgressRing
              progress={98}
              size={60}
              strokeWidth={5}
              color="#3B82F6"
              className="mb-2">
              
              <span className="text-sm font-bold text-brand-dark">98%</span>
            </ProgressRing>
            <p className="text-xs font-bold text-brand-dark">Fairness Score</p>
            <p className="text-[10px] text-slate-500">Across demographics</p>
          </Card>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Model Details
        </h3>
        <Card className="p-0 overflow-hidden mb-6">
          <div className="p-4 border-b border-slate-100 flex items-start">
            <Database
              size={18}
              className="text-brand-blue mr-3 shrink-0 mt-0.5" />
            
            <div>
              <h4 className="text-sm font-bold text-brand-dark">
                Training Data
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Trained on 2.5M+ anonymized clinical records from diverse global
                populations to minimize geographic bias.
              </p>
            </div>
          </div>
          <div className="p-4 border-b border-slate-100 flex items-start">
            <Activity
              size={18}
              className="text-brand-teal mr-3 shrink-0 mt-0.5" />
            
            <div>
              <h4 className="text-sm font-bold text-brand-dark">
                Explainability Method
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Utilizes SHAP (SHapley Additive exPlanations) to provide feature
                importance for every individual prediction.
              </p>
            </div>
          </div>
          <div className="p-4 flex items-start">
            <ShieldCheck
              size={18}
              className="text-emerald-500 mr-3 shrink-0 mt-0.5" />
            
            <div>
              <h4 className="text-sm font-bold text-brand-dark">
                Third-Party Audit
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Audited by the Ethical AI Institute. Passed all compliance
                checks for medical software (ISO 13485).
              </p>
            </div>
          </div>
        </Card>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start">
          <AlertCircle
            size={20}
            className="text-amber-500 mt-0.5 mr-3 shrink-0" />
          
          <div>
            <h4 className="text-sm font-bold text-amber-800 mb-1">
              Limitations
            </h4>
            <p className="text-xs text-amber-700/80 leading-relaxed">
              This model is a decision-support tool and should not replace
              professional medical judgment. It has lower confidence on rare
              pediatric conditions.
            </p>
          </div>
        </div>
      </div>
    </div>);

}