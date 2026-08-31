import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ds/Button';
import { Activity, ArrowRight, ArrowLeft } from 'lucide-react';
export function Onboarding2() {
  const navigate = useNavigate();
  return (
    <div className="w-full h-full bg-white flex flex-col">
      <div className="flex-1 flex flex-col">
        {/* Illustration Area */}
        <div className="h-[55%] w-full relative flex items-end justify-center pb-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-brand-surfaceDark to-white"></div>

          <div className="relative z-10 w-64 h-64">
            {/* Central Element */}
            <div className="absolute inset-0 bg-brand-teal/5 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white rounded-full shadow-soft flex items-center justify-center border border-brand-teal/10">
              <Activity
                size={64}
                className="text-brand-teal"
                strokeWidth={1.5} />
              
            </div>

            {/* Floating Elements */}
            <div className="absolute top-8 left-4 w-32 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center px-3 space-x-2">
              <div className="w-2 h-2 bg-brand-teal rounded-full"></div>
              <div className="w-16 h-2 bg-slate-100 rounded-full"></div>
            </div>
            <div className="absolute bottom-8 right-0 w-24 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center px-3 space-x-2">
              <div className="w-2 h-2 bg-brand-blue rounded-full"></div>
              <div className="w-10 h-2 bg-slate-100 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Text Content */}
        <div className="px-8 text-center">
          <h2 className="text-2xl font-bold text-brand-dark mb-4">
            Explainable Insights
          </h2>
          <p className="text-slate-500 leading-relaxed mb-8">
            Understand exactly how the AI arrived at its predictions with clear,
            transparent, and easy-to-read reports.
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="px-8 pb-12 flex items-center justify-between">
        <button className="text-slate-400 p-2 -ml-2" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} />
        </button>

        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
          <div className="w-6 h-2 bg-brand-teal rounded-full"></div>
          <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
        </div>

        <Button className="!rounded-full w-14 h-14 !p-0 flex items-center justify-center shadow-lg shadow-brand-teal/20 bg-gradient-to-r from-brand-teal to-brand-tealLight" onClick={() => navigate('/onboarding3')}>
          <ArrowRight size={24} />
        </Button>
      </div>
    </div>);

}