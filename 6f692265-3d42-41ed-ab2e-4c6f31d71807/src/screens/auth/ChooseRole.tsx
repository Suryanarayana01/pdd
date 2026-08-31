import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Stethoscope, ArrowLeft } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function ChooseRole() {
  const navigate = useNavigate();
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-6 flex items-center">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="px-8 flex-1 flex flex-col">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-brand-dark mb-3">
            Choose your role
          </h1>
          <p className="text-slate-500">
            Select how you want to use MediTrust AI to get the best experience.
          </p>
        </div>

        <div className="space-y-4">
          <Card
            className="flex items-center p-6 border-2 border-transparent hover:border-brand-blue hover:bg-brand-blue/5 transition-all group"
            onClick={() => navigate('/login/patient')}>
            
            <div className="w-16 h-16 bg-brand-blue/10 rounded-2xl flex items-center justify-center text-brand-blue mr-5 group-hover:scale-110 transition-transform">
              <User size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-brand-dark mb-1">
                I am a Patient
              </h3>
              <p className="text-sm text-slate-500">
                Get AI predictions and consult doctors
              </p>
            </div>
          </Card>

          <Card
            className="flex items-center p-6 border-2 border-transparent hover:border-brand-teal hover:bg-brand-teal/5 transition-all group"
            onClick={() => navigate('/login/doctor')}>
            
            <div className="w-16 h-16 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal mr-5 group-hover:scale-110 transition-transform">
              <Stethoscope size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-brand-dark mb-1">
                I am a Doctor
              </h3>
              <p className="text-sm text-slate-500">
                Review AI reports and treat patients
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>);

}