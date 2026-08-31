import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Activity, 
  Heart, 
  Droplet, 
  ChevronRight, 
  Calendar, 
  ShieldAlert, 
  TrendingUp, 
  Award, 
  PlusCircle, 
  BookOpen, 
  BrainCircuit 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../../components/ds/Card';
import { ProgressRing } from '../../components/ds/ProgressRing';
import { AIIndicator } from '../../components/ds/AIIndicator';
import { useAuth } from '../../context/AuthContext';
import { useHealthContext } from '../../context/HealthContext';

export function PatientDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    assessmentData, 
    predictionResults, 
    predictionHistory, 
    appointments, 
    notifications 
  } = useHealthContext();

  const unreadCount = notifications.filter(n => !n.read).length;

  // Calculate dynamic metrics
  const avgRisk = predictionResults 
    ? Math.round((predictionResults.diabetes.riskPercentage + predictionResults.hypertension.riskPercentage + predictionResults.heartDisease.riskPercentage) / 3)
    : null;
    
  const healthScore = avgRisk !== null ? 100 - avgRisk : null;
  
  const highRisks = predictionResults 
    ? Object.values(predictionResults).filter(r => typeof r === 'object' && r !== null && 'riskLevel' in r && r.riskLevel === 'High').length 
    : 0;

  // Map history to trend data
  const trendData = predictionHistory && predictionHistory.length > 0
    ? [...predictionHistory].reverse().map((p, idx) => {
        const avg = Math.round((p.diabetes.riskPercentage + p.hypertension.riskPercentage + p.heartDisease.riskPercentage) / 3);
        const score = 100 - avg;
        return {
          name: p.dateGenerated || `Run ${idx + 1}`,
          score
        };
      })
    : [];

  const getHealthStatus = (score: number | null) => {
    if (score === null) return { label: 'No Data', color: 'text-slate-500 bg-slate-50 border-slate-200' };
    if (score >= 90) return { label: 'Excellent', color: 'text-teal-700 bg-teal-50 border-teal-200' };
    if (score >= 80) return { label: 'Good', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 70) return { label: 'Fair', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Needs Attention', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const statusInfo = getHealthStatus(healthScore);

  // Get active upcoming appointment
  const upcomingApt = appointments.find(a => a.status === 'Upcoming' && a.patientEmail === user?.email);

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
              src="https://i.pravatar.cc/150?u=aarav"
              alt="Profile"
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Good Morning,</p>
            <h2 className="text-lg font-bold text-brand-dark max-w-[160px] truncate">
              {user?.name || user?.email || 'Aarav Sharma'}
            </h2>
          </div>
        </div>
        <button 
          className="w-10 h-10 bg-brand-surfaceDark rounded-full flex items-center justify-center relative hover:bg-slate-100 transition-colors"
          onClick={() => navigate('/notifications')}
        >
          <Bell size={20} className="text-slate-600" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-4 h-4 bg-rose-500 text-white text-[8px] font-bold rounded-full border border-white flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        
        {/* Overall Health Score Card */}
        <Card 
          className="mb-6 bg-gradient-to-br from-brand-blue to-brand-dark text-white border-none relative overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => navigate('/health-score-detail')}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>

          <div className="flex justify-between items-center relative z-10">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <AIIndicator size="sm" />
                <span className="text-sm font-medium text-brand-blueLight">
                  AI Health Score
                </span>
              </div>
              <p className="text-3xl font-bold mb-1">
                {healthScore !== null ? healthScore : '--'}
                <span className="text-lg text-brand-blueLight font-medium">
                  /100
                </span>
              </p>
              <p className="text-xs text-slate-300">
                {predictionResults ? 'Based on latest assessment' : 'No assessment data'}
              </p>
            </div>

            <ProgressRing
              progress={healthScore || 0}
              size={80}
              strokeWidth={6}
              color="#60A5FA"
              trackColor="rgba(255,255,255,0.1)"
            >
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                {statusInfo.label}
              </span>
            </ProgressRing>
          </div>
        </Card>

        {/* Quick Access Grid Actions */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          <button 
            onClick={() => navigate('/assessment')}
            className="flex flex-col items-center p-2 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-brand-teal/40 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mb-1">
              <PlusCircle size={16} />
            </div>
            <span className="text-[9px] font-bold text-slate-600 text-center leading-tight">Check</span>
          </button>
          
          <button 
            onClick={() => navigate('/explain-ai')}
            className="flex flex-col items-center p-2 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-brand-blue/40 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center mb-1">
              <BrainCircuit size={16} />
            </div>
            <span className="text-[9px] font-bold text-slate-600 text-center leading-tight">Explain AI</span>
          </button>
          
          <button 
            onClick={() => navigate('/reports')}
            className="flex flex-col items-center p-2 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-amber-500/40 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-1">
              <Award size={16} />
            </div>
            <span className="text-[9px] font-bold text-slate-600 text-center leading-tight">Reports</span>
          </button>

          <button 
            onClick={() => navigate('/ai-assistant')}
            className="flex flex-col items-center p-2 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-rose-500/40 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-1">
              <BookOpen size={16} />
            </div>
            <span className="text-[9px] font-bold text-slate-600 text-center leading-tight">AI Chat</span>
          </button>
        </div>

        {/* Vitals Grid */}
        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Current Vitals & Alerts
        </h3>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card 
            className="p-4 flex flex-col cursor-pointer hover:border-slate-300 transition-colors shadow-sm"
            onClick={() => navigate('/heart-rate-detail')}
          >
            <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-3">
              <Heart size={16} />
            </div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Heart Rate
            </p>
            <p className="text-lg font-bold text-brand-dark">
              {assessmentData ? assessmentData.heartRate : '--'}{' '}
              <span className="text-xs text-slate-400 font-normal">bpm</span>
            </p>
          </Card>
          
          <Card 
            className="p-4 flex flex-col cursor-pointer hover:border-slate-300 transition-colors shadow-sm"
            onClick={() => navigate('/risk-alerts-detail')}
          >
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mb-3">
              <ShieldAlert size={16} />
            </div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Risk Alerts
            </p>
            <p className="text-lg font-bold text-brand-dark">
              {highRisks}{' '}
              <span className="text-xs text-slate-400 font-normal">Active</span>
            </p>
          </Card>
          
          <Card 
            className="p-4 flex flex-col cursor-pointer hover:border-slate-300 transition-colors shadow-sm"
            onClick={() => navigate('/activity-detail')}
          >
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-3">
              <TrendingUp size={16} />
            </div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Activity Level
            </p>
            <p className="text-sm font-bold text-brand-dark truncate">
              {assessmentData ? assessmentData.exerciseFrequency : 'Not setup'}
            </p>
          </Card>
          
          <Card 
            className="p-4 flex flex-col cursor-pointer hover:border-slate-300 transition-colors shadow-sm"
            onClick={() => navigate('/assessment')}
          >
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-3">
              <Droplet size={16} />
            </div>
            <p className="text-xs text-slate-500 font-medium mb-1">
              Blood Pressure
            </p>
            <p className="text-lg font-bold text-brand-dark">
              {assessmentData ? assessmentData.bloodPressure : '--'}{' '}
              <span className="text-xs text-slate-400 font-normal">mmHg</span>
            </p>
          </Card>
        </div>

        {/* Health Score Trend Chart Section */}
        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Health Score Trend
        </h3>
        <Card className="mb-6 p-4 bg-white border border-slate-100 shadow-sm rounded-2xl">
          <div className="h-44 w-full">
            {trendData.length >= 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 'bold' }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 'bold' }} 
                    domain={['dataMin - 10', 'dataMax + 10']} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '0.75rem', 
                      border: 'none', 
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '10px'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#0D9488" 
                    fill="rgba(13, 148, 136, 0.1)" 
                    strokeWidth={2.5} 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : trendData.length === 1 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-2">
                <span className="text-2xl font-extrabold text-brand-teal mb-1">
                  {trendData[0].score}/100
                </span>
                <p className="text-xs text-slate-800 font-bold">First Assessment Completed</p>
                <p className="text-[9px] text-slate-450 mt-1 max-w-[200px] leading-relaxed font-semibold">
                  Complete another assessment in the future to log a trend line.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-2">
                <Activity className="w-8 h-8 text-slate-300 mb-2 animate-pulse" />
                <p className="text-xs text-slate-500 font-bold">No trend data available</p>
                <p className="text-[9px] text-slate-450 mt-1 max-w-[200px] leading-normal font-semibold">
                  Please take your first health check.
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Recent AI Insights */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-brand-dark">
            Recent AI Insights
          </h3>
          <button 
            className="text-xs font-semibold text-brand-teal hover:underline"
            onClick={() => navigate('/explain-ai')}
          >
            Explain AI
          </button>
        </div>

        {predictionResults ? (
          <Card 
            className="mb-6 p-0 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate('/explain-ai')}
          >
            <div className="p-4 border-b border-slate-100 flex items-start">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-brand-teal flex items-center justify-center mr-3 shrink-0">
                <Activity size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-xs font-bold text-brand-dark">
                    Cardiovascular Health
                  </h4>
                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                    predictionResults.heartDisease.riskLevel === 'High' ? 'bg-red-150 text-red-700' :
                    predictionResults.heartDisease.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {predictionResults.heartDisease.riskLevel} Risk
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-2 mb-2 leading-relaxed font-semibold">
                  {predictionResults.heartDisease.primaryInsight}
                </p>
              </div>
            </div>
            <div className="p-4 border-b border-slate-100 flex items-start">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center mr-3 shrink-0">
                <TrendingUp size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-xs font-bold text-brand-dark">
                    Metabolic Status
                  </h4>
                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                    predictionResults.diabetes.riskLevel === 'High' ? 'bg-red-150 text-red-700' :
                    predictionResults.diabetes.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {predictionResults.diabetes.riskLevel} Risk
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-2 mb-2 leading-relaxed font-semibold">
                  {predictionResults.diabetes.primaryInsight}
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="mb-6 p-6 text-center border-dashed border-2 border-slate-200">
            <p className="text-xs text-slate-400 font-bold mb-2">No AI prediction available yet.</p>
            <Button size="sm" onClick={() => navigate('/assessment')}>
              Start Assessment
            </Button>
          </Card>
        )}

        {/* Upcoming Consultations */}
        {upcomingApt && (
          <>
            <h3 className="text-sm font-bold text-brand-dark mb-3">
              Upcoming Consultation
            </h3>
            <Card 
              className="p-4 flex items-center cursor-pointer hover:border-slate-300 transition-colors shadow-sm"
              onClick={() => navigate(`/consultation/chat/${upcomingApt.doctorId}`)}
            >
              <div className="w-12 h-12 rounded-xl bg-brand-surfaceDark flex flex-col items-center justify-center mr-4 shrink-0 text-slate-600">
                <Calendar size={20} />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-bold text-brand-dark mb-0.5">
                  {upcomingApt.doctorName}
                </h4>
                <p className="text-[10px] text-slate-500 mb-1 leading-relaxed">
                  Scheduled Consultation • {upcomingApt.type} Call
                </p>
                <div className="flex items-center text-[9px] font-bold text-brand-teal">
                  <Calendar size={10} className="mr-1" /> {upcomingApt.date} • {upcomingApt.time}
                </div>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}