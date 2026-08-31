import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ds/Button';
import { ShieldCheck, ArrowRight } from 'lucide-react';
export function Onboarding1() {
  const navigate = useNavigate();
  return (
    <div className="w-full h-full bg-white flex flex-col">
      <div className="flex-1 flex flex-col">
        {/* Illustration Area */}
        <div className="h-[55%] w-full relative flex items-end justify-center pb-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-brand-surfaceDark to-white"></div>

          <div className="relative z-10 w-64 h-64">
            {/* Central Shield */}
            <div className="absolute inset-0 bg-brand-blue/5 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white rounded-full shadow-soft flex items-center justify-center border border-brand-blue/10">
              <ShieldCheck
                size={64}
                className="text-brand-blue"
                strokeWidth={1.5} />
              
            </div>

            {/* Floating Elements */}
            <div className="absolute top-4 right-8 w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
              <div className="w-6 h-2 bg-brand-teal/20 rounded-full"></div>
            </div>
            <div className="absolute bottom-12 left-4 w-14 h-14 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-brand-blue/20 border-t-brand-blue"></div>
            </div>
          </div>
        </div>

        {/* Text Content */}
        <div className="px-8 text-center">
          <h2 className="text-2xl font-bold text-brand-dark mb-4">
            Ethical AI You Can Trust
          </h2>
          <p className="text-slate-500 leading-relaxed mb-8">
            Our models are trained on diverse, unbiased datasets to ensure fair
            and accurate healthcare predictions for everyone.
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="px-8 pb-12 flex items-center justify-between">
        <div className="flex space-x-2">
          <div className="w-6 h-2 bg-brand-blue rounded-full"></div>
          <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
          <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
        </div>

        <Button className="!rounded-full w-14 h-14 !p-0 flex items-center justify-center shadow-lg shadow-brand-blue/20" onClick={() => navigate('/onboarding2')}>
          <ArrowRight size={24} />
        </Button>
      </div>
    </div>);

}