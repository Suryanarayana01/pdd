import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Users, 
  Activity, 
  Calendar, 
  ChevronRight, 
  Stethoscope, 
  Search, 
  LogOut 
} from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { useAuth } from '../../context/AuthContext';
import { useHealthContext } from '../../context/HealthContext';

export function DoctorDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { consultationRequests, appointments } = useHealthContext();
  const [searchQuery, setSearchQuery] = useState('');

  const pendingRequests = consultationRequests.filter(r => r.status === 'Pending');
  const upcomingApts = appointments.filter(a => a.status === 'Upcoming');

  // Filter requests based on search query
  const filteredRequests = consultationRequests.filter(req => 
    req.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.patientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.predictionName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = async () => {
    await logout();
    navigate('/role-selection');
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white rounded-b-3xl shadow-sm z-10 relative">
        <div className="flex items-center">
          <div 
            className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden mr-3 border border-slate-100 cursor-pointer"
            onClick={() => navigate('/profile')}
          >
            <img
              src="https://i.pravatar.cc/150?u=dr_anika"
              alt="Profile"
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium font-semibold">Welcome back,</p>
            <h2 className="text-base font-bold text-brand-dark max-w-[150px] truncate">
              {user?.name || 'Dr. Anika Verma'}
            </h2>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            className="w-10 h-10 bg-brand-surfaceDark rounded-full flex items-center justify-center relative hover:bg-slate-100 transition-colors"
            onClick={() => navigate('/notifications')}
          >
            <Bell size={18} className="text-slate-600" />
          </button>
          <button 
            className="w-10 h-10 bg-rose-50 rounded-full flex items-center justify-center hover:bg-rose-100 transition-colors text-rose-500"
            onClick={handleLogout}
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        
        {/* Search Bar */}
        <div className="relative mb-5">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" 
          />
          <input
            type="text"
            placeholder="Search patients, conditions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-teal/20 focus:border-brand-teal shadow-sm"
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 bg-gradient-to-br from-brand-teal to-brand-tealLight text-white border-none">
            <div className="flex items-center justify-between mb-2">
              <Users size={20} className="opacity-80" />
              <span className="text-[9px] font-bold bg-white/20 px-2 py-0.5 rounded-full uppercase">
                Active
              </span>
            </div>
            <p className="text-3xl font-bold mb-1">12</p>
            <p className="text-[10px] font-bold opacity-90 uppercase tracking-wider">Patients Assigned</p>
          </Card>
          
          <Card className="p-4 bg-white border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <Activity size={20} className="text-brand-blue" />
              {pendingRequests.length > 0 && (
                <span className="text-[8px] font-bold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full border border-rose-100">
                  {pendingRequests.length} Action
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-brand-dark mb-1">{pendingRequests.length}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Reviews Pending
            </p>
          </Card>
        </div>

        {/* Live Review Queue */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI Review Queue</h3>
          <span className="text-[10px] font-bold text-slate-400">{filteredRequests.length} total</span>
        </div>

        {filteredRequests.length === 0 ? (
          <Card className="p-6 text-center border-dashed border-2 border-slate-200 mb-6 bg-slate-50/50">
            <Stethoscope size={24} className="text-slate-350 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-bold">Queue is empty</p>
            <p className="text-[9px] text-slate-400 mt-1">No patient requests matching query.</p>
          </Card>
        ) : (
          <div className="space-y-4 mb-6">
            {filteredRequests.map(req => (
              <Card 
                key={req.id} 
                className={`p-4 border-l-4 shadow-sm hover:border-slate-300 transition-colors ${
                  req.status === 'Pending' ? 'border-l-rose-500 bg-white' : 'border-l-slate-300 bg-slate-50/50'
                }`}
              >
                <div 
                  className="flex justify-between items-start mb-2.5 cursor-pointer"
                  onClick={() => navigate(`/doctor/patient-details/${req.id}`)}
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 hover:text-brand-teal transition-colors">
                      {req.patientName}
                    </h4>
                    <p className="text-[9px] text-slate-500 font-semibold leading-relaxed">
                      {req.age} yrs • {req.gender} • {req.patientEmail}
                    </p>
                  </div>
                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    req.status === 'Pending' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {req.status}
                  </span>
                </div>
                
                <div className="bg-slate-50 rounded-xl p-3 mb-3 border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-800 mb-1">
                    AI Finding: {req.predictionName} ({req.predictionProbability}%)
                  </p>
                  <p className="text-[9px] text-slate-400 font-semibold leading-relaxed">
                    Symptoms: {req.symptoms.join(', ')}
                  </p>
                </div>
                
                {req.status === 'Pending' ? (
                  <button 
                    onClick={() => navigate(`/doctor/review/${req.id}`)}
                    className="w-full py-2 bg-brand-teal text-white rounded-xl text-xs font-bold shadow-sm shadow-brand-teal/15 hover:bg-brand-tealLight transition-colors"
                  >
                    Review Report & Prescribe
                  </button>
                ) : (
                  <div className="text-[10px] text-brand-teal font-bold flex items-center">
                    ✓ Reviewed & Prescribed
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Schedule */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Today's Schedule
          </h3>
        </div>
        
        {upcomingApts.length === 0 ? (
          <Card className="p-6 text-center border-dashed border-2 border-slate-200">
            <p className="text-xs text-slate-400 font-bold">No consultations scheduled today.</p>
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden bg-white border border-slate-100 shadow-sm">
            {upcomingApts.map(apt => (
              <div key={apt.id} className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-xl bg-brand-blue/10 text-brand-blue flex flex-col items-center justify-center mr-4 shrink-0 font-bold">
                    <span className="text-xs font-bold leading-none mb-0.5">
                      {apt.time.split(' ')[0]}
                    </span>
                    <span className="text-[9px] font-bold uppercase">{apt.time.split(' ')[1]}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{apt.patientName}</h4>
                    <p className="text-[9px] text-slate-500 font-semibold leading-relaxed mt-0.5">
                      {apt.type} Consultation
                    </p>
                  </div>
                </div>
                <button 
                  className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
                  onClick={() => navigate(`/consultation/chat/${apt.doctorId}`)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}