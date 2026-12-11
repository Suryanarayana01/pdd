import { useEffect, useState } from 'react';
import { 
  Activity, 
  Heart, 
  ShieldAlert, 
  TrendingUp, 
  FileText,
  Calendar,
  Sparkles,
  LogOut,
  Info,
  CheckCircle2,
  FileDown,
  Bot,
  Brain,
  Wind,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useHealthContext } from '../context/HealthContext';
import type { HealthAssessmentRecord } from '../context/HealthContext';
import { getAllDiseaseEntries } from '../utils/mockAIEngine';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { 
    assessmentData, 
    predictionResults, 
    predictionHistory,
    assessmentRecords,
    activeRecord,
    cloudSyncStatus,
    refreshCloudData,
    selectAssessmentRecord
  } = useHealthContext();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Derive dynamic metrics if data exists across all evaluated diseases
  const currentEntries = predictionResults ? getAllDiseaseEntries(predictionResults, assessmentData) : null;
  const avgRisk = currentEntries
    ? Math.round(currentEntries.reduce((sum, item) => sum + item.prediction.riskPercentage, 0) / currentEntries.length)
    : null;
    
  const healthScore = avgRisk !== null ? 100 - avgRisk : null;
  const highRisks = currentEntries ? currentEntries.filter(item => item.prediction.riskLevel === 'High').length : null;

  // Map history to dual physical Health Index + Mental Wellness trend data
  const trendData = predictionHistory && predictionHistory.length > 0
    ? [...predictionHistory].reverse().map((p, idx) => {
        const entries = getAllDiseaseEntries(p);
        const avg = Math.round(entries.reduce((sum, item) => sum + item.prediction.riskPercentage, 0) / entries.length);
        const score = 100 - avg;
        const mentalScore = p.mentalWellness?.overallWellnessScore ?? null;
        return {
          name: p.dateGenerated || `Run ${idx + 1}`,
          score,
          mentalScore,
        };
      })
    : [];

  // Interactive 4-4-4-4 Box Breathing & 5-4-3-2-1 Grounding state
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(0);
  const [groundingChecks, setGroundingChecks] = useState<boolean[]>([false, false, false, false, false]);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = window.setInterval(() => {
      setBreathSeconds((prev) => (prev + 1) % 16);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathingActive]);

  const breathPhaseIndex = Math.floor(breathSeconds / 4);
  const breathPhaseLabels = ['Inhale Slowly', 'Hold Gently', 'Exhale Slowly', 'Rest & Reset'];
  const breathCountdown = 4 - (breathSeconds % 4);
  const groundingSteps = [
    '5 things you can see around you',
    '4 things you can physically feel',
    '3 distinct sounds you hear right now',
    '2 calming scents or fresh air',
    '1 reassuring truth about this moment',
  ];

  const getHealthStatus = (score: number | null) => {
    if (score === null) return null;
    if (score >= 90) return { label: 'Excellent', color: 'text-teal-700 bg-teal-50 border-teal-200' };
    if (score >= 80) return { label: 'Good', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 70) return { label: 'Fair', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Needs Attention', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const currentBMI = assessmentData?.weight && assessmentData?.height
    ? Number((Number(assessmentData.weight) / Math.pow(Number(assessmentData.height) / 100, 2)).toFixed(1))
    : null;
  const mentalWellnessScore = predictionResults?.mentalWellness?.overallWellnessScore ?? null;

  const handleSelectRecord = (record: HealthAssessmentRecord, targetRoute?: string) => {
    selectAssessmentRecord(record);
    if (targetRoute) {
      navigate(targetRoute);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      
      {/* 1. Header Banner & Quick Navigation */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, {user?.name || user?.email}!
            </h1>
          </div>
          <p className="text-slate-600 mt-1 text-sm">
            MindTrack AI — Real-Time Mental Wellness, Mood Monitoring &amp; Explainable Predictive Healthcare.
          </p>
        </div>

        {/* 6 Core Dashboard Options Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link 
            to="/assessment" 
            className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-md shadow-teal-600/20"
          >
            <Activity size={16} /> New Assessment
          </Link>
          <Link 
            to="/prediction" 
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all"
          >
            <Sparkles size={16} className="text-teal-600" /> AI Prediction
          </Link>
          <Link 
            to="/reports" 
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all"
          >
            <FileDown size={16} className="text-slate-600" /> Reports
          </Link>
          <Link 
            to="/ai-assistant" 
            className="inline-flex items-center gap-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all"
          >
            <Bot size={16} className="text-teal-600" /> AI Bot
          </Link>
          <button 
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {cloudSyncStatus === 'db-not-created' && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-2.5">
            <ShieldAlert size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900">
                Supabase Database Tables Not Ready (<code className="font-mono">MindTrack AI Cloud Sync</code>)
              </p>
              <p className="text-amber-800 mt-0.5 leading-relaxed">
                Your assessments are currently saved only in this browser. To sync your records across browsers and Android when signing in with the same account, make sure <code className="font-mono">public.profiles</code> and <code className="font-mono">public.assessments</code> are created in Supabase SQL Editor.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refreshCloudData()}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0 transition-colors cursor-pointer"
          >
            Retry Sync
          </button>
        </div>
      )}

      {/* Real-Time Mental Wellness & Behavioral Snapshot */}
      <div className="mb-6 glass-card p-5 rounded-2xl border border-teal-200/80 bg-gradient-to-r from-teal-50/80 via-white to-sky-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Brain size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-extrabold text-slate-900">Real-Time Mental Wellness &amp; Mood Check-In</h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                {mentalWellnessScore !== null ? `Wellness Index: ${mentalWellnessScore}/100` : 'Ready for Check-In'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {assessmentData
                ? `Mood: ${assessmentData.moodState || 'Balanced / Neutral'} | Stress: ${assessmentData.stressLevel ?? '—'}/10 | Sleep: ${assessmentData.sleepHours || '—'} hrs (${assessmentData.sleepQuality || 'Restful'}) | Focus: ${assessmentData.focusEnergy ?? 'Moderate'}`
                : 'Log your real-time mood, stress (1–10), sleep hours, focus, and behavioral indicators in New Assessment for personalized mental + physical AI insights.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/assessment"
            className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
          >
            Update Mood Check-In
          </Link>
          <Link
            to="/ai-assistant"
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition-colors"
          >
            Talk to MindTrack Bot
          </Link>
        </div>
      </div>

      {/* Real-Time MindTrack Calm & Mindfulness Relief Hub (Box Breathing + 5-4-3-2-1 Grounding) */}
      <div className="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/40 to-teal-50/40 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Wind size={18} className="text-indigo-600" />
                <h2 className="text-sm font-extrabold text-slate-900">Guided Box Breathing (4-4-4-4)</h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Activate vagal calm during stress or anxious spikes. 4s inhale, 4s hold, 4s exhale, 4s rest.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-extrabold shrink-0">
              {breathingActive ? `${breathPhaseLabels[breathPhaseIndex]} • ${breathCountdown}s` : 'Ready'}
            </span>
          </div>

          <div className="my-4 bg-white rounded-xl p-3.5 border border-slate-200/80">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span>{breathingActive ? breathPhaseLabels[breathPhaseIndex] : 'Tap Start to begin 1-minute reset'}</span>
              <span className="text-teal-700">{breathingActive ? `${breathCountdown}s remaining` : '4s / phase'}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${breathPhaseIndex % 2 === 0 ? 'bg-teal-500' : 'bg-indigo-500'}`}
                style={{ width: breathingActive ? `${((4 - breathCountdown + 1) / 4) * 100}%` : '25%' }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBreathingActive((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {breathingActive ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Start Breathing</>}
            </button>
            <button
              type="button"
              onClick={() => {
                setBreathingActive(false);
                setBreathSeconds(0);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw size={13} /> Reset
            </button>
            <Link
              to="/ai-assistant"
              className="ml-auto text-xs font-bold text-indigo-700 hover:underline"
            >
              Open CBT Reframe in Bot →
            </Link>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-teal-100 bg-white shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">5-4-3-2-1 Sensory Grounding</h2>
              <p className="text-xs text-slate-500">Tap each step as you notice it to anchor out of panic or rumination.</p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-extrabold">
              {groundingChecks.filter(Boolean).length}/5 done
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2 mt-3">
            {groundingSteps.map((step, idx) => (
              <button
                key={step}
                type="button"
                onClick={() =>
                  setGroundingChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                }
                className={`text-left px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                  groundingChecks[idx]
                    ? 'bg-teal-50 border-teal-400 text-teal-900 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center text-[9px] ${
                  groundingChecks[idx] ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-400'
                }`}>
                  {groundingChecks[idx] ? '✓' : ''}
                </span>
                <span>{step}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Interactive Vital Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Card 1: Overall Health Score */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 border-t-4 border-t-teal-500 shadow-sm">
          <div className="flex items-start justify-between w-full">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overall Health Score</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {healthScore !== null ? healthScore : '—'}
                </span>
                {healthScore !== null && (
                  <span className="text-sm font-medium text-slate-400">/100</span>
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 flex-shrink-0">
              <Activity size={20} />
            </div>
          </div>
          <div className="flex justify-between items-center mt-auto">
            {healthScore !== null ? (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getHealthStatus(healthScore)?.color}`}>
                {getHealthStatus(healthScore)?.label}
              </span>
            ) : (
              <span className="text-xs text-slate-400 font-medium">No assessment logged</span>
            )}
            <Link to="/assessment" className="text-[11px] text-teal-650 hover:underline font-bold">Assess Now →</Link>
          </div>
        </div>

        {/* Card 2: Resting Heart Rate */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 border-t-4 border-t-rose-500 shadow-sm">
          <div className="flex items-start justify-between w-full">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resting Heart Rate</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {assessmentData ? assessmentData.heartRate : '—'}
                </span>
                {assessmentData && (
                  <span className="text-sm font-medium text-slate-400">bpm</span>
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
              <Heart size={20} />
            </div>
          </div>
          <div className="flex justify-between items-center mt-auto">
            <span className="text-xs font-semibold text-slate-500">
              {assessmentData ? 'Vitals logged' : 'Not recorded'}
            </span>
            <span className="text-xs text-slate-400 font-medium">Normal: 60-100</span>
          </div>
        </div>

        {/* Card 3: Blood Pressure & BMI */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 border-t-4 border-t-amber-500 shadow-sm">
          <div className="flex items-start justify-between w-full">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Blood Pressure / BMI</p>
              <div className="mt-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {assessmentData ? assessmentData.bloodPressure : '—/—'}
                </span>
                {currentBMI && (
                  <span className="text-xs text-slate-500 block font-medium mt-0.5">
                    BMI: <strong>{currentBMI}</strong> kg/m²
                  </span>
                )}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 flex-shrink-0">
              <ShieldAlert size={20} />
            </div>
          </div>
          <div className="flex justify-between items-center mt-auto">
            <span className="text-xs font-semibold text-slate-500">
              {assessmentData?.smokingStatus ? `Smoking: ${assessmentData.smokingStatus}` : 'Lifestyle vitals'}
            </span>
            <span className="text-[11px] text-amber-600 font-bold">Standard: 120/80</span>
          </div>
        </div>

        {/* Card 4: AI Risk Alert Summary */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 border-t-4 border-t-blue-500 shadow-sm">
          <div className="flex items-start justify-between w-full">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">High Risk Alerts</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {highRisks !== null ? highRisks : '0'}
                </span>
                <span className="text-xs text-slate-400 font-medium">conditions flagged</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="flex justify-between items-center mt-auto">
            {highRisks !== null && highRisks > 0 ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                Action Suggested
              </span>
            ) : (
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle2 size={12} /> Stable
              </span>
            )}
            <Link to="/prediction" className="text-[11px] text-blue-600 hover:underline font-bold">View AI Results →</Link>
          </div>
        </div>
      </div>

      {/* 3. Trend Chart & AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        
        {/* Health Score Trend Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Health Score Trend</h2>
              <p className="text-xs text-slate-500">Chronological history of evaluated composite health scores</p>
            </div>
            {predictionHistory.length > 0 && (
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">
                {predictionHistory.length} Record{predictionHistory.length > 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="min-h-[16rem] border border-slate-100 rounded-xl bg-slate-50/50 p-4">
            {predictionHistory && predictionHistory.length >= 1 ? (
              <div className="flex flex-col h-full justify-between gap-4">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} domain={[0, 100]} />
                      <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Area 
                        name="Composite Health"
                        type="monotone" 
                        dataKey="score" 
                        stroke="#0d9488" 
                        fill="#ccfbf1" 
                        strokeWidth={3} 
                        dot={{ r: 5, stroke: '#0d9488', strokeWidth: 2, fill: '#fff' }}
                        activeDot={{ r: 7, stroke: '#0d9488', strokeWidth: 2, fill: '#fff' }}
                      />
                      <Area
                        name="Mental Wellness"
                        type="monotone"
                        dataKey="mentalScore"
                        stroke="#4f46e5"
                        fill="#e0e7ff"
                        strokeWidth={2.5}
                        connectNulls
                        dot={{ r: 4, stroke: '#4f46e5', strokeWidth: 2, fill: '#fff' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                {predictionHistory.length === 1 && (
                  <div className="text-center p-2.5 bg-white rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs text-slate-600 font-medium">
                      First Assessment Logged. Submit future assessments to track your score trend over time.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-center">
                <Activity className="w-10 h-10 text-slate-400 mb-2.5 animate-pulse" />
                <p className="text-slate-700 font-bold text-sm">No assessments completed yet</p>
                <p className="text-xs text-slate-500 mt-1 mb-4 max-w-sm">
                  Complete your health assessment to generate your personalized AI risk estimate and explainable factors.
                </p>
                <Link to="/assessment" className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors">
                  Start Health Assessment
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent AI Insights */}
        <div className="glass-card p-6 rounded-2xl flex flex-col shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Latest AI Insights</h2>
            <Link to="/explain-ai" className="text-xs font-bold text-teal-650 hover:underline">
              Full Explainability →
            </Link>
          </div>
          
          {currentEntries ? (
            <div className="space-y-2.5 flex-grow max-h-80 overflow-y-auto pr-1">
              {currentEntries.map((item) => (
                <div key={item.key} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/70">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-slate-900 text-xs">{item.title}</h3>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${item.prediction.riskLevel === 'High' ? 'bg-rose-100 text-rose-700' : item.prediction.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {item.prediction.riskPercentage}% ({item.prediction.riskLevel})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.prediction.primaryInsight}</p>
                </div>
              ))}

              <div className="pt-2">
                <Link to="/reports" className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors">
                  <FileText size={14} /> View Complete Health Report
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-xl">
              <Info className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-slate-700 font-bold text-sm">No active assessment</p>
              <p className="text-xs text-slate-400 mt-1 mb-4">Complete an assessment to generate clinical risk estimates and recommendations.</p>
              <Link to="/assessment" className="text-xs text-teal-600 font-bold hover:underline">Start Assessment →</Link>
            </div>
          )}
        </div>
      </div>

      {/* 4. PREVIOUS ASSESSMENTS TABLE (Required Module Option) */}
      <div className="glass-card p-6 rounded-2xl shadow-sm border border-slate-200 mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="text-teal-600" size={20} />
              Previous Assessments & Predictions
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Historical assessments belonging to your account. Click any record to inspect or download its report.
            </p>
          </div>
          <Link
            to="/assessment"
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Activity size={14} /> New Assessment
          </Link>
        </div>

        {assessmentRecords.length === 0 ? (
          <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 p-6">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <h3 className="font-bold text-slate-800 text-sm">No Previous Assessments Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Your completed assessments will be saved here automatically and associated with your account.
            </p>
            <Link
              to="/assessment"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition-colors shadow-sm"
            >
              Start First Health Assessment →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Date Logged</th>
                  <th className="py-3 px-4">Vitals Summary</th>
                  <th className="py-3 px-4">BMI</th>
                  <th className="py-3 px-4">Diabetes Risk</th>
                  <th className="py-3 px-4">Hypertension</th>
                  <th className="py-3 px-4">Heart Disease</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assessmentRecords.map((rec) => {
                  const isActive = activeRecord?.id === rec.id;
                  const diab = rec.predictionResults.diabetes;
                  const htn = rec.predictionResults.hypertension;
                  const heart = rec.predictionResults.heartDisease;

                  return (
                    <tr 
                      key={rec.id} 
                      className={`hover:bg-slate-50/80 transition-colors ${isActive ? 'bg-teal-50/40' : ''}`}
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        <div className="flex items-center gap-2">
                          {isActive && (
                            <span className="w-2 h-2 rounded-full bg-teal-500" title="Active Assessment"></span>
                          )}
                          <span>{rec.dateFormatted}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        BP: {rec.assessmentData.bloodPressure} | Sugar: {rec.assessmentData.bloodSugar} mg/dL | HR: {rec.assessmentData.heartRate} bpm
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-700">
                        {rec.bmi} kg/m²
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${diab.riskLevel === 'High' ? 'bg-rose-100 text-rose-800' : (diab.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800')}`}>
                          {diab.riskPercentage}% ({diab.riskLevel})
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${htn.riskLevel === 'High' ? 'bg-rose-100 text-rose-800' : (htn.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800')}`}>
                          {htn.riskPercentage}% ({htn.riskLevel})
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${heart.riskLevel === 'High' ? 'bg-rose-100 text-rose-800' : (heart.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800')}`}>
                          {heart.riskPercentage}% ({heart.riskLevel})
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleSelectRecord(rec, '/prediction')}
                            className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            AI Prediction
                          </button>
                          <button
                            onClick={() => handleSelectRecord(rec, '/explain-ai')}
                            className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-teal-700 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Explain
                          </button>
                          <button
                            onClick={() => handleSelectRecord(rec, '/reports')}
                            className="px-2.5 py-1 bg-teal-50 border border-teal-200 hover:bg-teal-100 text-teal-800 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            Report
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. Educational Academic Disclaimer */}
      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs text-center font-medium shadow-sm">
        <strong>Academic Evaluation Note:</strong> MediTrust AI provides educational risk estimation and transparent explainability based on submitted clinical parameters. Predictions do not constitute clinical diagnoses or medical advice. Always consult certified healthcare professionals for treatment and diagnostic confirmation.
      </div>

    </div>
  );
}
