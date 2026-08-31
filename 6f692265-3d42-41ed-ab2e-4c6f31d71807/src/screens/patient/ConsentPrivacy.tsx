import React, { useState } from 'react';
import { ArrowLeft, Shield, Check } from 'lucide-react';
import { Button } from '../../components/ds/Button';
export function ConsentPrivacy() {
  const [agreed, setAgreed] = useState(false);
  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center border-b border-slate-100">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Data Consent</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue">
            <Shield size={32} />
          </div>
        </div>

        <h2 className="text-xl font-bold text-center text-brand-dark mb-2">
          Privacy & AI Consent
        </h2>
        <p className="text-sm text-center text-slate-500 mb-8">
          Before we analyze your symptoms, please review how your data is used.
        </p>

        <div className="space-y-6 mb-8">
          <div className="flex items-start">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mr-3 shrink-0 mt-0.5">
              <Check size={12} strokeWidth={3} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-brand-dark mb-1">
                Anonymized Processing
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your personal identity is stripped before your symptoms are
                processed by our AI models.
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mr-3 shrink-0 mt-0.5">
              <Check size={12} strokeWidth={3} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-brand-dark mb-1">
                No Third-Party Selling
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your medical data is never sold to pharmaceutical companies or
                advertisers.
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mr-3 shrink-0 mt-0.5">
              <Check size={12} strokeWidth={3} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-brand-dark mb-1">
                Doctor Access Control
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Only doctors you explicitly approve can view your full AI
                prediction reports.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-brand-surfaceDark p-4 rounded-xl mb-8">
          <label className="flex items-start cursor-pointer">
            <div
              className={`w-5 h-5 rounded border flex items-center justify-center mr-3 shrink-0 mt-0.5 transition-colors ${agreed ? 'bg-brand-blue border-brand-blue text-white' : 'border-slate-300 bg-white'}`}
              onClick={() => setAgreed(!agreed)}>
              
              {agreed && <Check size={14} />}
            </div>
            <span className="text-xs text-slate-600 leading-relaxed">
              I consent to MediTrust AI processing my health data to generate
              predictions. I understand this is not a final medical diagnosis.
            </span>
          </label>
        </div>

        <Button fullWidth size="lg" disabled={!agreed}>
          I Agree, Continue
        </Button>
      </div>
    </div>);

}