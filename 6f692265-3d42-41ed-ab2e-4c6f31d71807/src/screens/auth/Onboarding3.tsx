import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ds/Button';
import { Stethoscope, Check } from 'lucide-react';
export function Onboarding3() {
  const navigate = useNavigate();
  return (
    <div className="w-full h-full bg-white flex flex-col">
      <div className="flex-1 flex flex-col">
        {/* Illustration Area */}
        <div className="h-[55%] w-full relative flex items-end justify-center pb-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-brand-surfaceDark to-white"></div>

          <div className="relative z-10 w-64 h-64">
            {/* Central Element */}
            <div className="absolute inset-0 bg-brand-blue/5 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white rounded-full shadow-soft flex items-center justify-center border border-brand-blue/10">
              <Stethoscope
                size={64}
                className="text-brand-blue"
                strokeWidth={1.5} />
              
            </div>

            {/* Floating Elements */}
            <div className="absolute top-12 right-4 w-12 h-12 bg-white rounded-full shadow-sm border border-slate-100 flex items-center justify-center">
              <div className="w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center">
                <Check size={16} className="text-emerald-500" strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>

        {/* Text Content */}
        <div className="px-8 text-center">
          <h2 className="text-2xl font-bold text-brand-dark mb-4">
            Expert Doctor Support
          </h2>
          <p className="text-slate-500 leading-relaxed mb-8">
            Connect instantly with certified medical professionals who review
            your AI insights and provide personalized care.
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="px-8 pb-12 flex flex-col items-center space-y-6">
        <div className="flex space-x-2">
          <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
          <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
          <div className="w-6 h-2 bg-brand-blue rounded-full"></div>
        </div>

        <Button fullWidth size="lg" onClick={() => navigate('/role-selection')}>
          Get Started
        </Button>
      </div>
    </div>);

}