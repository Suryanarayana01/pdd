import React from 'react';
import {
  ArrowLeft,
  FileText,
  Download,
  Share2,
  CheckCircle } from
'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
export function MedicalReportDownload() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Export Report</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mb-6 relative">
          <FileText size={40} className="text-emerald-500" />
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
            <CheckCircle size={20} className="text-emerald-500" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-brand-dark mb-2 text-center">
          Report Ready
        </h2>
        <p className="text-sm text-slate-500 text-center mb-8 px-4">
          Your comprehensive AI prediction report and symptom analysis is ready
          to download.
        </p>

        <Card className="w-full p-4 mb-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <div>
              <p className="text-xs text-slate-500">Patient</p>
              <p className="text-sm font-bold text-brand-dark">Aarav Sharma</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Date</p>
              <p className="text-sm font-bold text-brand-dark">Oct 24, 2023</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">Primary Finding</p>
              <p className="text-sm font-bold text-brand-dark">
                Migraine with Aura
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Format</p>
              <p className="text-sm font-bold text-brand-dark">PDF (2.4 MB)</p>
            </div>
          </div>
        </Card>

        <div className="w-full space-y-4">
          <Button fullWidth size="lg" icon={<Download size={20} />}>
            Download PDF
          </Button>
          <Button
            fullWidth
            size="lg"
            variant="outline"
            icon={<Share2 size={20} />}>
            
            Share with Doctor
          </Button>
        </div>
      </div>
    </div>);

}