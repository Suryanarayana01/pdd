import { Users, Activity, Calendar, ChevronRight, Stethoscope } from 'lucide-react';
import { useHealthContext } from '../../context/HealthContext';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export default function DoctorDashboard() {
  const { consultationRequests, appointments } = useHealthContext();
  const { user } = useAuth();

  const pendingRequests = consultationRequests.filter(r => r.status === 'Pending');
  const upcomingApts = appointments.filter(a => a.status === 'Upcoming');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Welcome back, {user?.name || 'Doctor'}!</h1>
          <p className="text-slate-600 mt-1">Here is your clinician overview and patient queue for today.</p>
        </div>
        <div className="bg-teal-50 border border-teal-100 text-teal-800 px-4 py-2 rounded-xl text-xs font-semibold">
          🩺 Sandbox Clinician Console
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-600 text-white flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider opacity-90">Total Patients</p>
              <h3 className="text-4xl font-extrabold mt-2">12</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full self-start">+3 New Today</span>
        </div>

        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">AI Reviews Pending</p>
              <h3 className="text-4xl font-extrabold text-slate-900 mt-2">{pendingRequests.length}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <Activity size={20} />
            </div>
          </div>
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-full self-start">Requires Action</span>
        </div>

        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Appointments Today</p>
              <h3 className="text-4xl font-extrabold text-slate-900 mt-2">{upcomingApts.length}</h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Calendar size={20} />
            </div>
          </div>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full self-start">Scheduled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AI Review Queue */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">AI Review Queue</h2>
            <Link to="/doctor/requests" className="text-sm font-bold text-teal-600 hover:underline">View All Requests</Link>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">All patient requests reviewed!</p>
              <p className="text-xs text-slate-400 mt-1">Excellent job keeping up with the queue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map(req => (
                <div key={req.id} className="p-4 border border-slate-100 rounded-2xl bg-white hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-slate-950 text-base">{req.patientName}</h4>
                      <span className="text-xs text-slate-400 font-medium">{req.age} yrs • {req.gender}</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-lg">
                      <strong>AI Assessment:</strong> {req.predictionName} ({req.predictionProbability}% confidence) • <strong>Symptoms:</strong> {req.symptoms.slice(0, 2).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <span className="text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Urgent</span>
                    <Link to={`/doctor/review/${req.id}`} className="w-full md:w-auto text-center px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors">
                      Review Report
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Schedule */}
        <div className="glass-card p-6 rounded-2xl">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Today's Schedule</h2>
          {upcomingApts.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">No consultations today</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingApts.map(apt => (
                <div key={apt.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-white transition-colors flex items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex flex-col items-center justify-center text-teal-600 flex-shrink-0">
                      <span className="text-xs font-bold leading-none">{apt.time.split(' ')[0]}</span>
                      <span className="text-[9px] font-bold uppercase mt-1">{apt.time.split(' ')[1]}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{apt.patientName}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{apt.type} Consultation</p>
                    </div>
                  </div>
                  {apt.type === 'Chat' ? (
                    <Link to={`/consultation/chat/${apt.id}`} className="p-2 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-200 rounded-full text-slate-600 hover:text-teal-600 transition-all">
                      <ChevronRight size={18} />
                    </Link>
                  ) : (
                    <Link to={`/consultation/video/${apt.id}`} className="p-2 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-200 rounded-full text-slate-600 hover:text-teal-600 transition-all">
                      <ChevronRight size={18} />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
