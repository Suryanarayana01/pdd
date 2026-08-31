import React from 'react';
import { ArrowLeft, FileText, Download, Share2 } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function DoctorNotesPrescription() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Prescription</h1>
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-brand-teal">
          <Share2 size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <Card className="p-6 bg-white border border-slate-200 shadow-sm relative overflow-hidden">
          {/* Watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
            <FileText size={200} />
          </div>

          {/* Header */}
          <div className="border-b border-slate-200 pb-4 mb-4 flex justify-between items-start">
            <div>
              <h2 className="text-lg font-bold text-brand-teal">
                Dr. Anika Verma
              </h2>
              <p className="text-xs text-slate-500">MD, DM (Neurology)</p>
              <p className="text-xs text-slate-500">Reg No: MED-89234</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-brand-dark">
                Date: Oct 24, 2023
              </p>
            </div>
          </div>

          {/* Patient Info */}
          <div className="bg-slate-50 p-3 rounded-lg mb-6">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-slate-500 text-xs">Patient:</span>{' '}
                <span className="font-bold text-brand-dark">Aarav Sharma</span>
              </div>
              <div>
                <span className="text-slate-500 text-xs">Age/Sex:</span>{' '}
                <span className="font-bold text-brand-dark">32/M</span>
              </div>
            </div>
          </div>

          {/* Rx Section */}
          <div className="mb-6">
            <h3 className="text-2xl font-serif font-bold text-brand-dark mb-4">
              Rx
            </h3>

            <div className="mb-4">
              <p className="font-bold text-brand-dark text-sm">
                1. Sumatriptan 50mg Tablet
              </p>
              <p className="text-sm text-slate-600 ml-4">
                • Take 1 tablet at the onset of migraine.
              </p>
              <p className="text-sm text-slate-600 ml-4">
                • Do not exceed 200mg in 24 hours.
              </p>
            </div>

            <div>
              <p className="font-bold text-brand-dark text-sm">
                2. Naproxen 500mg Tablet
              </p>
              <p className="text-sm text-slate-600 ml-4">
                • Take 1 tablet twice daily after meals if pain persists.
              </p>
            </div>
          </div>

          {/* Notes */}
          <div className="mb-8">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">
              Clinical Notes
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              Patient presents with classic migraine with visual aura. Vitals
              are stable. Advised to maintain a headache diary and identify
              triggers. Follow up in 4 weeks.
            </p>
          </div>

          {/* Signature */}
          <div className="flex justify-end pt-4 border-t border-slate-200">
            <div className="text-center">
              <div className="font-signature text-2xl text-brand-teal mb-1">
                A. Verma
              </div>
              <p className="text-xs text-slate-500 border-t border-slate-300 pt-1">
                Signature
              </p>
            </div>
          </div>
        </Card>

        <button className="w-full mt-6 py-3 bg-brand-surfaceDark text-brand-dark rounded-xl font-bold text-sm flex items-center justify-center hover:bg-slate-200 transition-colors">
          <Download size={18} className="mr-2" /> Download PDF
        </button>
      </div>
    </div>);

}