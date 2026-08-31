import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X, AlertTriangle, Info, FileText } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
import { ProgressRing } from '../../components/ds/ProgressRing';
import { useHealthContext } from '../../context/HealthContext';

export function AIReportReview() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { consultationRequests, updateConsultationRequest } = useHealthContext();

  const req = consultationRequests.find(r => r.id === id) || consultationRequests[0];

  const [showForm, setShowForm] = useState(false);
  const [recommendation, setRecommendation] = useState('Avoid bright lights and rest in a quiet, dark room.');
  const [prescription, setPrescription] = useState('Sumatriptan 50mg as needed.');
  const [isLoading, setIsLoading] = useState(false);

  if (!req) {
    return (
      <div className="w-full h-full bg-brand-surface flex flex-col items-center justify-center p-6 text-center">
        <ArrowLeft size={24} className="text-slate-400 mb-4 cursor-pointer" onClick={() => navigate(-1)} />
        <p className="text-xs text-slate-500 font-bold">Request not found.</p>
      </div>
    );
  }

  const handleSubmitReview = async (status: 'Approved' | 'Rejected') => {
    setIsLoading(true);
    try {
      // Update status in shared state
      updateConsultationRequest(req.id, status, recommendation, prescription);
      
      // Let's also insert a notification to the patient!
      const emailLower = req.patientEmail.toLowerCase().trim();
      const savedNotifs = JSON.parse(localStorage.getItem(`medi_notifications_${emailLower}`) || '[]');
      const newNotif = {
        id: `notif_${Date.now()}`,
        title: `AI Report ${status === 'Approved' ? 'Approved' : 'Reviewed'} by Clinician`,
        description: `Dr. Anika Verma has reviewed your AI prediction. Clinical note: ${recommendation}`,
        type: 'assessment',
        severity: status === 'Approved' ? 'success' : 'warning',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: false
      };
      localStorage.setItem(`medi_notifications_${emailLower}`, JSON.stringify([newNotif, ...savedNotifs]));
      
      navigate('/dashboard/doctor');
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/doctor')}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Review AI Report</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-40 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold">Patient</p>
            <h2 className="text-base font-bold text-brand-dark">{req.patientName}</h2>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 font-semibold">Generated</p>
            <p className="text-xs font-bold text-slate-700">{req.dateGenerated}</p>
          </div>
        </div>

        <Card className="border-2 border-brand-teal/20 bg-brand-teal/5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] text-brand-teal font-extrabold mb-0.5">
                PRIMARY PREDICTION
              </p>
              <h3 className="text-base font-extrabold text-brand-dark leading-tight">
                {req.predictionName}
              </h3>
            </div>
            <ProgressRing
              progress={req.predictionProbability}
              size={60}
              strokeWidth={5}
              color="#14B8A6"
            >
              <span className="text-xs font-extrabold text-brand-dark">{req.predictionProbability}%</span>
            </ProgressRing>
          </div>

          <div className="bg-white rounded-xl p-3 border border-brand-teal/10">
            <p className="text-[10px] font-bold text-brand-dark mb-2">
              Reported Symptoms:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {req.symptoms.map((sym, index) => (
                <span 
                  key={index} 
                  className="bg-slate-50 border border-slate-100 text-slate-650 px-2 py-0.5 rounded-full text-[9px] font-semibold"
                >
                  {sym}
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* Doctor Note Input Form Drawer overlay style */}
        {showForm ? (
          <Card className="p-4 bg-white border border-brand-teal/30 space-y-4 animate-fadeIn">
            <h3 className="text-xs font-bold text-brand-dark flex items-center">
              <FileText size={16} className="text-brand-teal mr-1.5" /> Prescription Summary
            </h3>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Recommendation Notes</label>
              <textarea
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                rows={2}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-brand-teal"
                placeholder="Lifestyle recommendations..."
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Prescription Drugs</label>
              <input
                type="text"
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-700 focus:outline-none focus:border-brand-teal"
                placeholder="Prescription medicines..."
              />
            </div>

            <div className="flex gap-3">
              <Button 
                variant="ghost" 
                className="flex-1" 
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-brand-teal hover:bg-brand-tealLight"
                onClick={() => handleSubmitReview('Approved')}
                loading={isLoading}
              >
                Submit Notes
              </Button>
            </div>
          </Card>
        ) : (
          <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4 flex items-start">
            <AlertTriangle
              size={18}
              className="text-amber-500 mt-0.5 mr-3 shrink-0" 
            />
            <p className="text-[10px] text-amber-800 leading-relaxed font-semibold">
              Cross-reference symptoms with other cardiovascular conditions. In case of critical cardiovascular parameters, check standard drug interactions.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Sticky Action Bar */}
      {!showForm && (
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-6 rounded-b-[2.5rem] flex space-x-3 z-20">
          <Button
            variant="outline"
            className="flex-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
            onClick={() => handleSubmitReview('Rejected')}
            disabled={isLoading}
          >
            <X size={18} className="mr-2" /> Reject Report
          </Button>
          
          <Button 
            className="flex-1 bg-brand-teal hover:bg-brand-tealLight shadow-brand-teal/20"
            onClick={() => setShowForm(true)}
            disabled={isLoading}
          >
            <Check size={18} className="mr-2" /> Approve & Prescribe
          </Button>
        </div>
      )}
    </div>
  );
}