import { Link, useParams, useNavigate } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { ArrowLeft, FileText } from 'lucide-react';
import { useState } from 'react';

export default function DoctorNotesPrescription() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { consultationRequests, updateConsultationRequest } = useHealthContext();

  const req = consultationRequests.find(r => r.id === id);

  const [recommendation, setRecommendation] = useState('');
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!req) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Request Not Found</h2>
        <Link to="/doctor/dashboard" className="text-teal-600 font-bold hover:underline mt-4 inline-block">Return to Dashboard</Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recommendation || !prescriptionNotes) return;

    setIsSubmitting(true);
    setTimeout(() => {
      updateConsultationRequest(req.id, 'Approved', recommendation, prescriptionNotes);
      setIsSubmitting(false);
      navigate('/doctor/dashboard');
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/doctor/review/${req.id}`} className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 transition-colors shadow-sm">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Clinician Recommendation</h1>
            <p className="text-slate-600 mt-1">Issue official clinical notes and prescription details for {req.patientName}.</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Prescription Form */}
        <div className="md:col-span-2">
          <form onSubmit={handleSubmit} className="glass-card p-6 rounded-2xl space-y-6">
            <div>
              <label htmlFor="recommendation" className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">Clinical Assessment / Diagnosis</label>
              <textarea
                id="recommendation"
                rows={4}
                value={recommendation}
                onChange={e => setRecommendation(e.target.value)}
                placeholder="Enter your clinical summary, diagnosis confirmation, and general advisory..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                required
              />
            </div>

            <div>
              <label htmlFor="prescription" className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">Rx Medications & Schedule</label>
              <textarea
                id="prescription"
                rows={5}
                value={prescriptionNotes}
                onChange={e => setPrescriptionNotes(e.target.value)}
                placeholder="List prescribed medicines, dosage instructions, and schedules (e.g. Sumatriptan 50mg as needed, Max 200mg/day)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              <FileText size={18} /> {isSubmitting ? 'Issuing Prescription...' : 'Issue Recommendation & Prescription'}
            </button>
          </form>
        </div>

        {/* Patient Reference Card */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Patient Reference</h3>
            
            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <div>
                <span className="text-slate-400 block mb-0.5">Name</span>
                <span className="text-slate-800 text-sm font-bold">{req.patientName}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block mb-0.5">Age</span>
                  <span className="text-slate-800 text-sm font-bold">{req.age} years</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Gender</span>
                  <span className="text-slate-800 text-sm font-bold">{req.gender}</span>
                </div>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Symptoms Reported</span>
                <ul className="list-disc pl-4 space-y-1 mt-1 text-slate-700">
                  {req.symptoms.map((sym, idx) => (
                    <li key={idx}>{sym}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">AI Diagnostic Match</span>
                <span className="text-slate-800 font-bold block mt-1">{req.predictionName} ({req.predictionProbability}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
