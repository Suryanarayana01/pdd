import React, { useState } from 'react';
import { ArrowLeft, Search, Check } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { AIIndicator } from '../../components/ds/AIIndicator';
const commonSymptoms = [
'Headache',
'Fever',
'Cough',
'Fatigue',
'Nausea',
'Dizziness',
'Shortness of breath',
'Chest pain',
'Muscle ache',
'Sore throat'];

export function SymptomsSelection() {
  const [selected, setSelected] = useState<string[]>(['Headache', 'Fatigue']);
  const toggleSymptom = (symptom: string) => {
    if (selected.includes(symptom)) {
      setSelected(selected.filter((s) => s !== symptom));
    } else {
      setSelected([...selected, symptom]);
    }
  };
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex flex-col z-10">
        <div className="flex items-center mb-4">
          <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-brand-dark">Select Symptoms</h1>
        </div>

        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          
          <input
            type="text"
            placeholder="Search symptoms..."
            className="w-full bg-brand-surfaceDark border-none rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20" />
          
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-32">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-brand-dark">Common Symptoms</h3>
          <span className="text-xs text-slate-500">
            {selected.length} selected
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {commonSymptoms.map((symptom) => {
            const isSelected = selected.includes(symptom);
            return (
              <button
                key={symptom}
                onClick={() => toggleSymptom(symptom)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center ${isSelected ? 'bg-brand-blue text-white shadow-md shadow-brand-blue/20' : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-blue/50'}`}>
                
                {isSelected && <Check size={14} className="mr-1.5" />}
                {symptom}
              </button>);

          })}
        </div>
      </div>

      {/* Bottom Action */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-6 rounded-b-[2.5rem]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <AIIndicator size="sm" className="mr-2" />
            <span className="text-xs font-medium text-slate-500">
              AI will analyze these symptoms
            </span>
          </div>
        </div>
        <Button fullWidth size="lg" disabled={selected.length === 0}>
          Analyze Symptoms
        </Button>
      </div>
    </div>);

}