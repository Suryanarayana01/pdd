import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, AlertOctagon, Info, Check, ShieldAlert } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { Button } from '../../components/ds/Button';

export function EmergencySupport() {
  const navigate = useNavigate();
  const [showCallConfirm, setShowCallConfirm] = useState(false);
  const [callingNumber, setCallingNumber] = useState('');

  const handleCallClick = (num: string) => {
    setCallingNumber(num);
    setShowCallConfirm(true);
  };

  const executeCall = () => {
    setShowCallConfirm(false);
    window.location.href = `tel:${callingNumber}`;
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/patient')}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Emergency Support</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-6">
        
        {/* Urgent Warning Banner */}
        <div className="bg-rose-50 border border-rose-150 rounded-2xl p-4 flex items-start">
          <AlertOctagon size={20} className="text-rose-500 mt-0.5 mr-3 shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-rose-700 mb-0.5">Urgent Medical Warning</h4>
            <p className="text-[10px] text-rose-605 leading-relaxed font-semibold">
              If you are experiencing severe chest pain, sudden numbness, or difficulty breathing, call emergency services immediately.
            </p>
          </div>
        </div>

        {/* Hotlines */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Emergency Hotlines
          </h3>
          <div className="space-y-3">
            <Card className="p-4 bg-white flex items-center justify-between shadow-sm">
              <div>
                <h4 className="text-xs font-bold text-slate-800">National Emergency Services</h4>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">Call Hotline 112</p>
              </div>
              <button 
                onClick={() => handleCallClick('112')}
                className="w-10 h-10 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center hover:bg-rose-100 transition-colors"
              >
                <Phone size={18} />
              </button>
            </Card>

            <Card className="p-4 bg-white flex items-center justify-between shadow-sm">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Ambulance Services</h4>
                <p className="text-[10px] text-slate-400 font-bold mt-0.5">Call Hotline 102</p>
              </div>
              <button 
                onClick={() => handleCallClick('102')}
                className="w-10 h-10 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center hover:bg-rose-100 transition-colors"
              >
                <Phone size={18} />
              </button>
            </Card>
          </div>
        </div>

        {/* Critical guidance */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Basic Guidance Protocols
          </h3>
          <Card className="p-4 bg-white space-y-4 shadow-sm">
            <div>
              <h4 className="text-xs font-bold text-slate-800 mb-1">Cardiac Symptoms (Chest Pain)</h4>
              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                Sit down in a resting position. Keep warm and calm. Do not engage in any physical task. Have someone stay close.
              </p>
            </div>
            
            <div className="border-t border-slate-100 pt-3">
              <h4 className="text-xs font-bold text-slate-800 mb-1">Severe Hypertension Crisis</h4>
              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                Rest in a quiet, dark environment. Avoid stress triggers. Check arterial blood pressure. Call a physician if levels stay above 180/120 mmHg.
              </p>
            </div>
          </Card>
        </div>

      </div>

      {/* Confirmation Dialog Overlay */}
      {showCallConfirm && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <Card className="w-full max-w-xs p-5 bg-white space-y-4 animate-scaleUp">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-3">
                <ShieldAlert size={24} />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Confirm Call Trigger</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold mt-1.5">
                Are you sure you want to dial the emergency hotline number <strong className="text-brand-dark">{callingNumber}</strong>?
              </p>
            </div>
            
            <div className="flex gap-3 pt-2">
              <Button 
                variant="ghost" 
                className="flex-1 text-xs py-2"
                onClick={() => setShowCallConfirm(false)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 text-xs py-2 bg-rose-500 hover:bg-rose-600"
                onClick={executeCall}
              >
                Call Number
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
