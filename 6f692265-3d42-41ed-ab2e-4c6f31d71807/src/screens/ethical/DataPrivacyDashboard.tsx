import React from 'react';
import { ArrowLeft, Shield, Lock, EyeOff, Server } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function DataPrivacyDashboard() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Data Privacy</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 shadow-sm border border-emerald-100">
            <Shield size={40} strokeWidth={1.5} />
          </div>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-brand-dark mb-2">
            Your Data is Secure
          </h2>
          <p className="text-sm text-slate-500 px-4">
            MediTrust AI employs military-grade encryption and strict access
            controls to protect your health information.
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <Card className="p-4 flex items-start">
            <Lock size={24} className="text-brand-blue mr-4 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-brand-dark mb-1">
                End-to-End Encryption
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                All data transmitted between your device and our servers is
                encrypted using AES-256.
              </p>
            </div>
          </Card>

          <Card className="p-4 flex items-start">
            <EyeOff size={24} className="text-brand-teal mr-4 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-brand-dark mb-1">
                Anonymized AI Processing
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your personal identifiers (name, email) are stripped before
                symptoms are sent to the AI model.
              </p>
            </div>
          </Card>

          <Card className="p-4 flex items-start">
            <Server size={24} className="text-amber-500 mr-4 shrink-0" />
            <div>
              <h3 className="text-sm font-bold text-brand-dark mb-1">
                HIPAA Compliant Servers
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Data is stored on dedicated, compliant servers with regular
                third-party security audits.
              </p>
            </div>
          </Card>
        </div>

        <button className="w-full py-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-brand-dark shadow-sm flex justify-between items-center px-4">
          <span>Download Privacy Policy (PDF)</span>
          <ArrowLeft size={16} className="rotate-180 text-slate-400" />
        </button>
      </div>
    </div>);

}