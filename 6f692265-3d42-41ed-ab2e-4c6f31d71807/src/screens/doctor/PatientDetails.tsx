import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MessageCircle, Activity, FileText, Heart, Droplet, User } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { useHealthContext } from '../../context/HealthContext';

export function PatientDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { consultationRequests } = useHealthContext();

  // Find request by id
  const req = consultationRequests.find(r => r.id === id) || consultationRequests[0];

  // Try to load physical vitals from local database using email identifier
  let vitals = { heartRate: 72, bloodPressure: '120/80', bloodSugar: 90, height: 175, weight: 70 };
  if (req) {
    const saved = localStorage.getItem(`medi_assessment_${req.patientEmail.toLowerCase()}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.heartRate) vitals.heartRate = parsed.heartRate;
        if (parsed.bloodPressure) vitals.bloodPressure = parsed.bloodPressure;
        if (parsed.bloodSugar) vitals.bloodSugar = parsed.bloodSugar;
        if (parsed.height) vitals.height = parsed.height;
        if (parsed.weight) vitals.weight = parsed.weight;
      } catch (e) {}
    }
  }

  if (!req) {
    return (
      <div className="w-full h-full bg-brand-surface flex flex-col items-center justify-center p-6 text-center">
        <ArrowLeft size={24} className="text-slate-400 mb-4 cursor-pointer" onClick={() => navigate(-1)} />
        <p className="text-xs text-slate-500 font-bold">Patient record not found.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/doctor')}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Patient Profile</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar">
        {/* Profile Header Card */}
        <div className="bg-white px-6 pb-6 rounded-b-3xl shadow-sm mb-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-slate-100 overflow-hidden mb-3 border-2 border-slate-100 shadow-sm flex items-center justify-center text-slate-400">
              <User size={36} />
            </div>
            <h2 className="text-base font-bold text-brand-dark">{req.patientName}</h2>
            <p className="text-xs text-slate-500 mb-4 font-semibold leading-none">
              {req.age} yrs • {req.gender} • {req.patientEmail}
            </p>

            <div className="flex space-x-3 w-full">
              <button 
                onClick={() => navigate(`/consultation/chat/dr_anika`)}
                className="flex-1 flex items-center justify-center py-2.5 bg-brand-teal/10 text-brand-teal rounded-xl font-bold text-xs hover:bg-brand-teal/15 transition-colors"
              >
                <MessageCircle size={15} className="mr-1.5" /> Message
              </button>
              <a 
                href="tel:9876543210"
                className="flex-1 flex items-center justify-center py-2.5 bg-brand-blue/10 text-brand-blue rounded-xl font-bold text-xs hover:bg-brand-blue/15 transition-colors"
              >
                <Phone size={15} className="mr-1.5" /> Call
              </a>
            </div>
          </div>
        </div>

        <div className="px-6 pb-24 space-y-6">
          
          {/* Latest AI Report Info */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Latest AI Report
            </h3>
            <Card className={`p-4 border-l-4 shadow-sm ${req.status === 'Pending' ? 'border-l-rose-500 bg-white' : 'border-l-brand-teal bg-slate-50'}`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{req.dateGenerated}</p>
                  <h4 className="text-sm font-bold text-slate-800 mt-0.5">
                    {req.predictionName}
                  </h4>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed mt-1">
                    Risk Probability: {req.predictionProbability}%
                  </p>
                </div>
                <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  req.status === 'Pending' ? 'bg-rose-55 text-rose-600' : 'bg-brand-teal/10 text-brand-teal'
                }`}>
                  {req.status}
                </span>
              </div>
              {req.status === 'Pending' && (
                <button 
                  onClick={() => navigate(`/doctor/review/${req.id}`)}
                  className="w-full py-2 bg-brand-teal text-white rounded-xl text-xs font-bold shadow-sm shadow-brand-teal/15 hover:bg-brand-tealLight transition-colors"
                >
                  Open & Review AI Report
                </button>
              )}
            </Card>
          </div>

          {/* Somatic Vitals */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Physical Vitals
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <Card className="p-3 text-center bg-white shadow-sm">
                <Heart size={14} className="text-rose-500 mx-auto mb-1" />
                <p className="text-[9px] text-slate-400 font-bold uppercase">Heart Rate</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {vitals.heartRate} <span className="text-[9px] text-slate-400 font-normal">bpm</span>
                </p>
              </Card>
              
              <Card className="p-3 text-center bg-white shadow-sm">
                <Droplet size={14} className="text-blue-500 mx-auto mb-1" />
                <p className="text-[9px] text-slate-400 font-bold uppercase">Blood Press.</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">{vitals.bloodPressure}</p>
              </Card>
              
              <Card className="p-3 text-center bg-white shadow-sm">
                <Activity size={14} className="text-amber-500 mx-auto mb-1" />
                <p className="text-[9px] text-slate-400 font-bold uppercase">Sugar Level</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {vitals.bloodSugar} <span className="text-[9px] text-slate-400 font-normal">mg/dL</span>
                </p>
              </Card>
            </div>
          </div>

          {/* Background and Medical logs */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              Medical Log Summary
            </h3>
            <Card className="p-0 overflow-hidden bg-white border border-slate-100 shadow-sm">
              <div className="p-4 border-b border-slate-100 flex items-center">
                <Activity size={16} className="text-slate-400 mr-3" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Symptom Triggers Reported
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed mt-0.5">
                    {req.symptoms.join(', ')}
                  </p>
                </div>
              </div>
              <div className="p-4 flex items-center">
                <FileText size={16} className="text-slate-400 mr-3" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Calculated BMI Index
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold leading-relaxed mt-0.5">
                    {(vitals.weight / Math.pow(vitals.height / 100, 2)).toFixed(1)} (Height: {vitals.height}cm • Weight: {vitals.weight}kg)
                  </p>
                </div>
              </div>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}