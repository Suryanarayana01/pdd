import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ds/Button';
import { Shield, Heart, Brain } from 'lucide-react';
export function Welcome() {
  const navigate = useNavigate();
  return (
    <div className="w-full h-full bg-white flex flex-col relative">
      {/* Decorative Top */}
      <div className="h-[45%] bg-brand-surfaceDark rounded-b-[3rem] relative overflow-hidden flex items-center justify-center">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoNTksMTMwLDI0NiwwLjA1KSIvPjwvc3ZnPg==')]"></div>

        {/* Abstract Illustration */}
        <div className="relative w-64 h-64">
          <div className="absolute inset-0 bg-brand-blue/10 rounded-full blur-2xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-white rounded-full shadow-xl border border-slate-100 flex items-center justify-center">
            <Heart size={64} className="text-brand-blue opacity-20 absolute" />
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="w-16 h-16 bg-brand-blue/10 rounded-2xl flex items-center justify-center text-brand-blue">
                <Shield size={28} />
              </div>
              <div className="w-16 h-16 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal mt-6">
                <Brain size={28} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-8 pt-10 pb-12 flex flex-col">
        <div className="mb-auto text-center">
          <h1 className="text-3xl font-bold text-brand-dark mb-4 leading-tight">
            Your Health,
            <br />
            Empowered by AI
          </h1>
          <p className="text-slate-500 text-base leading-relaxed">
            Experience the future of healthcare with transparent, ethical, and
            highly accurate AI predictions.
          </p>
        </div>

        <div className="space-y-4">
          <Button fullWidth size="lg" onClick={() => navigate('/onboarding')}>
            Get Started
          </Button>
          <Button fullWidth variant="ghost" size="lg" onClick={() => navigate('/role-selection')}>
            Log In
          </Button>
        </div>
      </div>
    </div>);

}