import { Link, useParams } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { Stethoscope, FileText, ChevronRight } from 'lucide-react';

export default function ConsultationSummary() {
  const { id } = useParams();
  const { doctors, consultationRequests } = useHealthContext();

  const doc = doctors.find(d => d.id === id) || doctors[0];

  // Find a matching prescription for this patient (we look at requests marked Approved)
  const approvedRequest = consultationRequests.find(r => r.status === 'Approved') || {
    recommendation: 'Rest in a quiet, dark room. Keep hydrated and check blood pressure daily.',
    prescriptionNotes: '1. Sumatriptan 50mg - 1 tablet as needed at onset of aura. Max 2 tablets in 24 hours.\n2. Paracetamol 650mg - 1 tablet every 6 hours if pain persists.'
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 font-sans tracking-tight">Consultation Summary</h1>
          <p className="text-slate-500 mt-1">Review the diagnostic report, prescription, and directives issued by your clinician.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="text-teal-600 w-5 h-5" /> Clinical Notes & Assessment
            </h2>
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl mb-6">
              <p className="text-xs font-semibold text-slate-600 leading-relaxed whitespace-pre-line">
                {approvedRequest.recommendation}
              </p>
            </div>

            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Stethoscope className="text-teal-600 w-5 h-5" /> Rx Prescribed Medications
            </h2>
            <div className="p-4 bg-teal-50/30 border border-teal-100/55 rounded-xl">
              <p className="text-xs font-semibold text-teal-900 leading-relaxed whitespace-pre-line">
                {approvedRequest.prescriptionNotes}
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Link to="/dashboard" className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs text-center border border-slate-200 transition-colors">
              Return to Dashboard
            </Link>
            <Link to="/explain-ai" className="flex-1 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs text-center flex items-center justify-center gap-1.5 shadow-md shadow-teal-600/10 transition-colors">
              Explore Explainable AI <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Doctor Summary Info */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl bg-slate-50/50 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-200 overflow-hidden mx-auto border border-slate-150 mb-3">
              <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
            </div>
            <h4 className="font-extrabold text-slate-950 text-sm">{doc.name}</h4>
            <span className="text-[10px] text-teal-600 font-bold mt-1 block">{doc.specialty}</span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-4">Consultation Closed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
