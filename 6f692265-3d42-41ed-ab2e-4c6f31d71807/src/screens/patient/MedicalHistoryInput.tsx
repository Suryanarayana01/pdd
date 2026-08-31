import React from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
export function MedicalHistoryInput() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex items-center border-b border-slate-100 z-10">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-brand-dark">Medical History</h1>
          <p className="text-xs text-slate-500">Step 3 of 3</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="mb-6">
          <h3 className="text-sm font-bold text-brand-dark mb-3">
            Pre-existing Conditions
          </h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <div className="bg-brand-blue/10 text-brand-blue px-3 py-1.5 rounded-full text-xs font-medium flex items-center">
              Hypertension{' '}
              <button className="ml-2 hover:text-brand-dark">
                <X size={12} />
              </button>
            </div>
            <div className="bg-brand-blue/10 text-brand-blue px-3 py-1.5 rounded-full text-xs font-medium flex items-center">
              Asthma{' '}
              <button className="ml-2 hover:text-brand-dark">
                <X size={12} />
              </button>
            </div>
          </div>
          <button className="text-xs font-bold text-brand-teal flex items-center">
            <Plus size={14} className="mr-1" /> Add Condition
          </button>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-bold text-brand-dark mb-3">
            Current Medications
          </h3>
          <Card className="p-3 mb-2 flex justify-between items-center">
            <div>
              <p className="text-sm font-bold text-brand-dark">Lisinopril</p>
              <p className="text-xs text-slate-500">10mg • Once daily</p>
            </div>
            <button className="text-slate-400 hover:text-rose-500">
              <X size={16} />
            </button>
          </Card>
          <Card className="p-3 mb-3 flex justify-between items-center">
            <div>
              <p className="text-sm font-bold text-brand-dark">
                Albuterol Inhaler
              </p>
              <p className="text-xs text-slate-500">As needed</p>
            </div>
            <button className="text-slate-400 hover:text-rose-500">
              <X size={16} />
            </button>
          </Card>
          <button className="text-xs font-bold text-brand-teal flex items-center">
            <Plus size={14} className="mr-1" /> Add Medication
          </button>
        </div>

        <div className="mb-8">
          <h3 className="text-sm font-bold text-brand-dark mb-3">Allergies</h3>
          <div className="bg-brand-surfaceDark border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500">
            No known allergies
          </div>
        </div>

        <Button fullWidth size="lg">
          Submit Profile
        </Button>
      </div>
    </div>);

}