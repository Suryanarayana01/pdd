import { Link } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { ArrowLeft, Stethoscope } from 'lucide-react';

export default function PatientRequestsList() {
  const { consultationRequests } = useHealthContext();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Approved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button & Title */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/doctor/dashboard" className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 transition-colors shadow-sm">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Patient Requests</h1>
            <p className="text-slate-600 mt-1">Review active and completed patient clinical consultation requests.</p>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden p-6">
        {consultationRequests.length === 0 ? (
          <div className="text-center py-16">
            <Stethoscope className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="font-bold text-lg text-slate-950">No patient requests yet</h3>
            <p className="text-slate-500 text-sm mt-1">New requests from symptom assessments will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="pb-4 pt-2">Patient</th>
                  <th className="pb-4 pt-2">Vitals/Details</th>
                  <th className="pb-4 pt-2">AI Diagnostic Assessment</th>
                  <th className="pb-4 pt-2">Date Submitted</th>
                  <th className="pb-4 pt-2">Status</th>
                  <th className="pb-4 pt-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {consultationRequests.map(req => (
                  <tr key={req.id} className="text-slate-700 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4">
                      <div className="font-bold text-slate-950 text-base">{req.patientName}</div>
                      <div className="text-xs text-slate-400 font-medium">{req.patientEmail}</div>
                    </td>
                    <td className="py-4">
                      <div className="text-sm font-medium">{req.age} yrs • {req.gender}</div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{req.predictionName}</span>
                        <span className="text-xs font-bold text-slate-400">({req.predictionProbability}%)</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{req.symptoms.join(', ')}</div>
                    </td>
                    <td className="py-4 text-sm font-medium text-slate-500">
                      {req.dateGenerated}
                    </td>
                    <td className="py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {req.status === 'Pending' ? (
                        <Link to={`/doctor/review/${req.id}`} className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all inline-block shadow-sm">
                          Review Report
                        </Link>
                      ) : (
                        <Link to={`/doctor/review/${req.id}`} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all inline-block border border-slate-200">
                          View Details
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
