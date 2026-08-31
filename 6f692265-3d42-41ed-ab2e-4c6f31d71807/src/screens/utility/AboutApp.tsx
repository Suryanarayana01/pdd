import React from 'react';
import { ArrowLeft, Shield, Sparkles, Heart } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function AboutApp() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">About</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-3xl shadow-lg border border-slate-100 flex items-center justify-center mb-4 relative">
            <Shield size={36} className="text-brand-blue" strokeWidth={1.5} />
            <Sparkles
              size={14}
              className="text-brand-teal absolute top-4 right-4" />
            
          </div>
          <h2 className="text-2xl font-bold text-brand-dark">MediTrust AI</h2>
          <p className="text-sm text-slate-500 mb-1">
            Version 2.4.0 (Build 892)
          </p>
          <p className="text-xs text-brand-teal font-bold">
            Ethical AI for Healthcare
          </p>
        </div>

        <Card className="p-5 mb-6">
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            MediTrust AI was built with a single mission: to democratize access
            to accurate, explainable, and unbiased healthcare diagnostics.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            By combining state-of-the-art machine learning with certified
            medical expertise, we aim to provide proactive health insights you
            can trust.
          </p>
        </Card>

        <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm mb-8">
          <button className="w-full p-4 flex items-center justify-between border-b border-slate-100 hover:bg-slate-50">
            <span className="text-sm font-medium text-brand-dark">
              Terms of Service
            </span>
          </button>
          <button className="w-full p-4 flex items-center justify-between border-b border-slate-100 hover:bg-slate-50">
            <span className="text-sm font-medium text-brand-dark">
              Privacy Policy
            </span>
          </button>
          <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50">
            <span className="text-sm font-medium text-brand-dark">
              Open Source Licenses
            </span>
          </button>
        </div>

        <div className="text-center flex flex-col items-center">
          <p className="text-xs text-slate-400 flex items-center">
            Made with{' '}
            <Heart size={12} className="text-rose-500 mx-1 fill-rose-500" /> by
            MediTrust Team
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            © 2023 MediTrust AI Inc. All rights reserved.
          </p>
        </div>
      </div>
    </div>);

}