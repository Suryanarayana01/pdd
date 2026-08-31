import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ds/Button';
export function OTPVerification() {
  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-6 flex items-center">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="px-8 flex-1 flex flex-col">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-brand-dark mb-3">
            Verify Email
          </h1>
          <p className="text-slate-500 leading-relaxed">
            We've sent a 4-digit code to{' '}
            <span className="font-medium text-brand-dark">
              aarav.sharma@example.com
            </span>
          </p>
        </div>

        <div className="flex justify-between mb-10">
          {[1, 2, 3, 4].map((i) =>
          <input
            key={i}
            type="text"
            maxLength={1}
            className="w-16 h-16 bg-brand-surfaceDark border border-slate-200 rounded-2xl text-center text-2xl font-bold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
            defaultValue={i === 1 ? '4' : i === 2 ? '8' : ''} />

          )}
        </div>

        <Button fullWidth size="lg" className="mb-8">
          Verify & Continue
        </Button>

        <div className="text-center">
          <p className="text-slate-500 text-sm mb-2">
            Didn't receive the code?
          </p>
          <button className="font-bold text-brand-blue text-sm">
            Resend Code (0:45)
          </button>
        </div>
      </div>
    </div>);

}