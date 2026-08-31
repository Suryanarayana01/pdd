import React from 'react';
import { ArrowLeft, FileText, CheckCircle } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Input } from '../../components/ds/Input';
export function DoctorRecommendationForm() {
  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center border-b border-slate-100">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">
          Add Recommendation
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="bg-brand-teal/10 text-brand-teal px-4 py-3 rounded-xl flex items-center mb-6">
          <CheckCircle size={18} className="mr-2" />
          <span className="text-sm font-bold">
            AI Prediction Approved: Migraine with Aura
          </span>
        </div>

        <div className="space-y-6 mb-8">
          <div>
            <label className="block text-sm font-bold text-brand-dark mb-2">
              Doctor's Notes
            </label>
            <textarea
              className="w-full bg-brand-surfaceDark border border-slate-200 rounded-xl p-4 text-sm text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal h-32 resize-none"
              placeholder="Enter your clinical observations and advice here..."
              defaultValue="Patient exhibits classic symptoms of migraine with aura. Advised rest in a dark, quiet room during onset. Prescribing Sumatriptan for acute relief.">
            </textarea>
          </div>

          <div>
            <label className="block text-sm font-bold text-brand-dark mb-2">
              Prescription
            </label>
            <div className="bg-brand-surface border border-slate-200 rounded-xl p-4 mb-3">
              <Input
                label="Medication Name"
                defaultValue="Sumatriptan"
                className="mb-3" />
              
              <div className="grid grid-cols-2 gap-3">
                <Input label="Dosage" defaultValue="50mg" />
                <Input label="Frequency" defaultValue="As needed" />
              </div>
            </div>
            <button className="text-sm font-bold text-brand-teal flex items-center">
              + Add another medication
            </button>
          </div>

          <div>
            <label className="block text-sm font-bold text-brand-dark mb-2">
              Follow-up Required?
            </label>
            <div className="flex space-x-3">
              <button className="flex-1 py-3 rounded-xl border-2 border-brand-teal bg-brand-teal/5 text-brand-teal font-bold text-sm">
                Yes
              </button>
              <button className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-500 font-medium text-sm">
                No
              </button>
            </div>
          </div>
        </div>

        <Button
          fullWidth
          size="lg"
          className="bg-brand-teal hover:bg-brand-tealLight shadow-brand-teal/20">
          
          Send to Patient
        </Button>
      </div>
    </div>);

}