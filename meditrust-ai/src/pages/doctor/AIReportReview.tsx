import { Link, useParams, useNavigate } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { ArrowLeft, X, Check, AlertTriangle } from 'lucide-react';

export default function AIReportReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { consultationRequests, updateConsultationRequest } = useHealthContext();

  const req = consultationRequests.find(r => r.id === id);

  if (!req) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900">Request Not Found</h2>
        <p className="text-slate-600 mt-2">The requested consultation review could not be found or has expired.</p>
        <Link to="/doctor/dashboard" className="text-teal-600 font-bold hover:underline mt-4 inline-block">Return to Dashboard</Link>
      </div>
    );
  }

  const handleReject = () => {
    updateConsultationRequest(req.id, 'Rejected', 'AI Prediction rejected by clinician.', 'No prescription issued.');
    navigate('/doctor/dashboard');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/doctor/dashboard" className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 transition-colors shadow-sm">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Review AI Report</h1>
            <p className="text-slate-600 mt-1">Review the AI diagnostic indicators before issuing clinician approval.</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Details Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-2xl">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Patient Under Review</p>
                <h2 className="text-2xl font-extrabold text-slate-950 mt-1">{req.patientName}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{req.age} yrs • {req.gender}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Date Submitted</p>
                <p className="text-sm font-bold text-slate-800 mt-1">{req.dateGenerated}</p>
              </div>
            </div>

            <div className="bg-teal-50 border border-teal-100 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Primary Prediction</span>
                  <h3 className="text-xl font-bold text-slate-950 mt-2">{req.predictionName}</h3>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-extrabold text-teal-600">{req.predictionProbability}%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 font-bold uppercase tracking-wider">AI Confidence Score</div>
                </div>
              </div>

              {/* SHAP Indicators */}
              <div className="bg-white rounded-xl p-4 border border-teal-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Key Feature Contributions (SHAP Analysis)</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                    <span className="text-xs text-slate-600 font-semibold">{req.symptoms[0] || 'Visual aura'}</span>
                    <span className="text-xs font-bold text-rose-500">+0.42</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                    <span className="text-xs text-slate-600 font-semibold">{req.symptoms[1] || 'Throbbing headache'}</span>
                    <span className="text-xs font-bold text-rose-500">+0.28</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-600 font-semibold">Prior Clinical History</span>
                    <span className="text-xs font-bold text-emerald-500">-0.15</span>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Reported Notes / Symptoms</h3>
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl mb-6">
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                {req.reportedNotes || 'No notes reported by patient.'}
              </p>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="space-y-6">
          {/* Alternative Predictions */}
          <div className="glass-card p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Alternative Predictions</h3>
            <div className="space-y-3">
              <div className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Tension Headache</span>
                <span className="text-xs font-bold text-slate-500">12%</span>
              </div>
              <div className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Cluster Headache</span>
                <span className="text-xs font-bold text-slate-500">1%</span>
              </div>
            </div>
          </div>

          {/* Safety Warning */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start">
            <AlertTriangle size={20} className="text-amber-500 mt-0.5 mr-3 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Clinician Safety Warning</h4>
              <p className="text-xs text-amber-800 leading-relaxed font-medium">
                Ensure prescribed treatments do not conflict with patient histories (e.g. blood pressure meds, active allergies, or other contraindicated conditions).
              </p>
            </div>
          </div>

          {/* Review Decision Buttons */}
          {req.status === 'Pending' ? (
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={handleReject}
                className="py-3 bg-white hover:bg-rose-50 border border-rose-200 hover:border-rose-300 text-rose-600 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <X size={16} /> Reject Report
              </button>
              <Link 
                to={`/doctor/recommendation/${req.id}`}
                className="py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-teal-600/20 text-center"
              >
                <Check size={16} /> Approve & Prescribe
              </Link>
            </div>
          ) : (
            <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 text-center text-xs font-semibold text-slate-600">
              This request was marked as <span className="font-bold uppercase">{req.status}</span>.
              {req.recommendation && (
                <div className="mt-4 p-3 bg-white border border-slate-200 text-left rounded-xl">
                  <div className="font-bold text-slate-800 mb-1">Prescription Notes:</div>
                  <p className="text-slate-600 font-medium leading-relaxed">{req.prescriptionNotes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
