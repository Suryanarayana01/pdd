import React from 'react';
import {
  ArrowLeft,
  FileText,
  CheckCircle,
  Download,
  Calendar } from
'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
export function ConsultationSummary() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Summary</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500 mb-3">
            <CheckCircle size={32} />
          </div>
          <h2 className="text-xl font-bold text-brand-dark">
            Consultation Complete
          </h2>
          <p className="text-sm text-slate-500">
            Dr. Anika Verma • Oct 24, 2023
          </p>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Doctor's Notes
        </h3>
        <Card className="p-4 mb-6 bg-white border-l-4 border-l-brand-teal">
          <p className="text-sm text-slate-600 leading-relaxed">
            Patient presents with classic migraine with visual aura. Vitals are
            stable. Advised to maintain a headache diary and identify triggers.
            Follow up in 4 weeks.
          </p>
        </Card>

        <h3 className="text-sm font-bold text-brand-dark mb-3">Prescription</h3>
        <Card className="p-0 overflow-hidden mb-6">
          <div className="p-4 border-b border-slate-100 flex items-start">
            <div className="w-10 h-10 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center mr-3 shrink-0">
              <FileText size={20} />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-brand-dark">
                Sumatriptan 50mg
              </h4>
              <p className="text-xs text-slate-500 mb-2">
                1 tablet at onset • As needed
              </p>
            </div>
          </div>
          <div className="p-4 flex items-start">
            <div className="w-10 h-10 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center mr-3 shrink-0">
              <FileText size={20} />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-brand-dark">
                Naproxen 500mg
              </h4>
              <p className="text-xs text-slate-500 mb-2">
                1 tablet twice daily • After meals
              </p>
            </div>
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-center">
            <button className="text-xs font-bold text-brand-blue flex items-center">
              <Download size={14} className="mr-1" /> Download Full Rx PDF
            </button>
          </div>
        </Card>

        <h3 className="text-sm font-bold text-brand-dark mb-3">Next Steps</h3>
        <Card className="p-4 flex items-center border border-slate-200">
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mr-4 shrink-0">
            <Calendar size={20} />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-brand-dark">
              Follow-up Appointment
            </h4>
            <p className="text-xs text-slate-500">Recommended in 4 weeks</p>
          </div>
          <Button size="sm" className="px-3 py-1.5 text-xs">
            Book
          </Button>
        </Card>
      </div>
    </div>);

}