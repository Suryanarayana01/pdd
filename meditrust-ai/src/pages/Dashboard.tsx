import { useState } from 'react';
import { 
  Activity, 
  Heart, 
  ShieldAlert, 
  TrendingUp, 
  X, 
  Info, 
  Lightbulb, 
  HeartPulse, 
  ShieldCheck
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useHealthContext } from '../context/HealthContext';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type ModalType = 'health-score' | 'heart-rate' | 'risk-alerts' | 'activity' | 'insight-cardio' | 'insight-metabolic' | 'insight-bp' | null;

export default function Dashboard() {
  const { assessmentData, predictionResults, predictionHistory } = useHealthContext();
  const { user } = useAuth();
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  // Generate dynamic metrics if data exists
  const avgRisk = predictionResults 
    ? Math.round((predictionResults.diabetes.riskPercentage + predictionResults.hypertension.riskPercentage + predictionResults.heartDisease.riskPercentage) / 3)
    : null;
    
  const healthScore = avgRisk !== null ? 100 - avgRisk : null;
  const highRisks = predictionResults ? Object.values(predictionResults).filter(r => typeof r === 'object' && 'riskLevel' in r && r.riskLevel === 'High').length : null;

  // Map history to trend data, fallback to empty array if empty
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
    if (score === null) return null;
    if (score >= 90) return { label: 'Excellent', color: 'text-teal-700 bg-teal-50 border-teal-200' };
    if (score >= 80) return { label: 'Good', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 70) return { label: 'Fair', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Needs Attention', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  // Vitals definitions
  const vitals = {
    heartRate: assessmentData?.heartRate || 72,
    bloodPressure: assessmentData?.bloodPressure || '120/80',
    bloodSugar: assessmentData?.bloodSugar || 90,
    exercise: assessmentData?.exerciseFrequency || 'Weekly',
    smoking: assessmentData?.smokingStatus || 'Never',
    height: assessmentData?.height || 175,
    weight: assessmentData?.weight || 70,
  };

  const bmi = vitals.weight && vitals.height 
    ? Number((vitals.weight / Math.pow(vitals.height / 100, 2)).toFixed(1)) 
    : 22.9;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      
      {/* Welcome header banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name || user?.email}!</h1>
          <p className="text-slate-600">Here is your health overview based on your latest data.</p>
        </div>
        {!assessmentData && (
          <Link to="/assessment" className="bg-teal-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-teal-700 transition-colors inline-block text-center cursor-pointer">
            Take Health Assessment
          </Link>
        )}
      </div>

      {/* Grid containing interactive vital cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Card 1: Overall Health Score */}
        <div 
          onClick={() => setActiveModal('health-score')}
          className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 cursor-pointer hover:shadow-lg transition-shadow border-t-4 border-t-teal-500"
        >
          <div className="flex items-start justify-between w-full">
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Overall Health Score</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {healthScore !== null ? healthScore : 'No data'}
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
              <span className="text-xs text-slate-400 font-medium">Click to assess</span>
            )}
            <span className="text-[10px] text-teal-650 hover:underline font-bold">Details →</span>
          </div>
        </div>

        {/* Card 2: Heart Rate Avg */}
        <div 
          onClick={() => setActiveModal('heart-rate')}
          className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 cursor-pointer hover:shadow-lg transition-shadow border-t-4 border-t-rose-500"
        >
          <div className="flex items-start justify-between w-full">
            <div className="flex-grow min-w-0 pr-2">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Heart Rate Avg</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-extrabold text-slate-900 break-words">
                  {assessmentData ? assessmentData.heartRate : 'No data'}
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
            <span className="text-xs font-semibold text-slate-400">Resting heart rate</span>
            <span className="text-[10px] text-rose-650 hover:underline font-bold">Details →</span>
          </div>
        </div>

        {/* Card 3: Risk Alerts */}
        <div 
          onClick={() => setActiveModal('risk-alerts')}
          className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 cursor-pointer hover:shadow-lg transition-shadow border-t-4 border-t-amber-500"
        >
          <div className="flex items-start justify-between w-full">
            <div className="flex-grow min-w-0 pr-2">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Risk Alerts</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-extrabold text-slate-900 break-words">
                  {highRisks !== null ? highRisks : 'No data'}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 flex-shrink-0">
              <ShieldAlert size={20} />
            </div>
          </div>
          <div className="flex justify-between items-center mt-auto">
            {highRisks !== null ? (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${highRisks > 0 ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-slate-600 bg-slate-50 border-slate-200'}`}>
                {highRisks > 0 ? 'Action Required' : 'Vitals Stable'}
              </span>
            ) : (
              <span className="text-xs text-slate-400 font-medium">Click to assess</span>
            )}
            <span className="text-[10px] text-amber-650 hover:underline font-bold">Details →</span>
          </div>
        </div>

        {/* Card 4: Activity Level */}
        <div 
          onClick={() => setActiveModal('activity')}
          className="glass-card p-6 rounded-2xl flex flex-col justify-between h-40 cursor-pointer hover:shadow-lg transition-shadow border-t-4 border-t-blue-500"
        >
          <div className="flex items-start justify-between w-full">
            <div className="flex-grow min-w-0 pr-2">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Activity Level</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-extrabold text-slate-900 break-words md:text-2xl">
                  {assessmentData ? assessmentData.exerciseFrequency : 'No data'}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="flex justify-between items-center mt-auto">
            <span className="text-xs font-semibold text-slate-400">Exercise frequency</span>
            <span className="text-[10px] text-blue-650 hover:underline font-bold">Details →</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Responsive Health score trend chart block */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Health Score Trend</h2>
          <div className="min-h-[18rem] border border-slate-100 rounded-xl bg-slate-50/50 p-4">
            {predictionHistory && predictionHistory.length >= 1 ? (
              <div className="flex flex-col h-full justify-between gap-4">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} domain={[0, 100]} />
                      <Tooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#0ea5e9" 
                        fill="#e0f2fe" 
                        strokeWidth={3} 
                        dot={{ r: 6, stroke: '#0ea5e9', strokeWidth: 2, fill: '#fff' }}
                        activeDot={{ r: 8, stroke: '#0ea5e9', strokeWidth: 2, fill: '#fff' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                {predictionHistory.length === 1 && (
                  <div className="text-center p-2.5 bg-white rounded-xl border border-slate-100 shadow-sm mt-2">
                    <p className="text-sm font-bold text-slate-800">
                      First Assessment Logged: <span className="text-teal-650 font-extrabold">{trendData[0]?.score}/100</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      Complete another assessment in the future to start tracking your health score trend over time.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center">
                <Activity className="w-12 h-12 text-slate-400 mb-3 animate-pulse" />
                <p className="text-slate-600 font-bold">No assessments completed yet</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">Complete your first health check to calculate and track your scores.</p>
                <Link to="/assessment" className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors cursor-pointer">
                  Start Health Assessment
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent AI insights listing with "Know More" action trigger */}
        <div className="glass-card p-6 rounded-2xl flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 mb-6">Recent AI Insights</h2>
          
          {predictionResults ? (
            <div className="space-y-4 flex-grow">
              <div className="p-4 rounded-xl border border-teal-100 bg-teal-50/50 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Cardiovascular Health</h3>
                  <p className="text-xs text-slate-655 mt-1 line-clamp-2 font-medium leading-relaxed">{predictionResults.heartDisease.primaryInsight}</p>
                </div>
                <button 
                  onClick={() => setActiveModal('insight-cardio')}
                  className="mt-3 text-xs font-bold text-teal-650 hover:underline text-left cursor-pointer bg-transparent border-none outline-none self-start"
                >
                  Know More →
                </button>
              </div>
              <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/50 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Metabolic Status</h3>
                  <p className="text-xs text-slate-655 mt-1 line-clamp-2 font-medium leading-relaxed">{predictionResults.diabetes.primaryInsight}</p>
                </div>
                <button 
                  onClick={() => setActiveModal('insight-metabolic')}
                  className="mt-3 text-xs font-bold text-amber-700 hover:underline text-left cursor-pointer bg-transparent border-none outline-none self-start"
                >
                  Know More →
                </button>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Blood Pressure Analysis</h3>
                  <p className="text-xs text-slate-655 mt-1 line-clamp-2 font-medium leading-relaxed">{predictionResults.hypertension.primaryInsight}</p>
                </div>
                <button 
                  onClick={() => setActiveModal('insight-bp')}
                  className="mt-3 text-xs font-bold text-slate-600 hover:underline text-left cursor-pointer bg-transparent border-none outline-none self-start"
                >
                  Know More →
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-xl">
              <Activity className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-500 font-medium">No recent insights</p>
              <p className="text-sm text-slate-400 mt-1 mb-4">Complete an assessment to get personalized AI feedback.</p>
              <Link to="/assessment" className="text-sm text-teal-600 font-bold hover:underline">Start Assessment</Link>
            </div>
          )}
        </div>
      </div>

      {/* RENDER MODAL DYNAMIC DETAILS OVERLAY */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 space-y-6 shadow-2xl relative animate-scaleUp">
            
            {/* Modal Close Button */}
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* MODAL 1: Health Score Details */}
            {activeModal === 'health-score' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <Activity className="text-teal-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Health Score Breakdown</h3>
                </div>
                <div className="bg-teal-50/50 border border-teal-100 rounded-2xl p-4 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-slate-450 font-bold uppercase">Calculated Vitals score</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                      {healthScore !== null ? `${healthScore}/100` : '--'}
                    </p>
                  </div>
                  {healthScore !== null && (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getHealthStatus(healthScore)?.color}`}>
                      {getHealthStatus(healthScore)?.label}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Calculation Logic</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                    The score is calculated as 100 minus the average percentage probability across Diabetes ({predictionResults?.diabetes.riskPercentage || 0}%), Hypertension ({predictionResults?.hypertension.riskPercentage || 0}%), and Heart Disease ({predictionResults?.heartDisease.riskPercentage || 0}%).
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contributing Factors</h4>
                  <div className="space-y-2 text-xs">
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-center">
                      <span className="font-bold text-slate-700">Resting Heart Rate ({vitals.heartRate} bpm)</span>
                      <span className="font-extrabold text-green-700">✓ Healthy</span>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-center">
                      <span className="font-bold text-slate-700">Blood Pressure ({vitals.bloodPressure} mmHg)</span>
                      <span className={vitals.bloodPressure.split('/')[0] && Number(vitals.bloodPressure.split('/')[0]) > 130 ? 'font-extrabold text-amber-700' : 'font-extrabold text-green-700'}>
                        {vitals.bloodPressure.split('/')[0] && Number(vitals.bloodPressure.split('/')[0]) > 130 ? '⚠ Elevated' : '✓ Normal'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODAL 2: Heart Rate Details */}
            {activeModal === 'heart-rate' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <Heart className="text-rose-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Heart Rate Details</h3>
                </div>
                <div className="bg-rose-50/30 border border-rose-100 rounded-2xl p-4 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-slate-450 font-bold uppercase">Resting Pulse</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{vitals.heartRate} bpm</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${vitals.heartRate >= 60 && vitals.heartRate <= 100 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                    {vitals.heartRate >= 60 && vitals.heartRate <= 100 ? 'Normal Vitals' : 'Requires Review'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Clinical Reference</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                    Standard resting heart rate ranges between 60 and 100 beats per minute. Highly active individuals or athletes can exhibit lower rates (40–60 bpm) due to superior cardiovascular conditioning.
                  </p>
                </div>
                <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100 text-xs text-teal-800 leading-relaxed font-semibold flex items-start">
                  <Lightbulb size={16} className="text-teal-600 mr-2 shrink-0 mt-0.5" />
                  <div>
                    <strong>Recommendations:</strong> Focus on maintaining aerobic activity (such as brisk walking) for 150 minutes weekly. Avoid stress triggers or excessive caffeine usage.
                  </div>
                </div>
              </div>
            )}

            {/* MODAL 3: Risk Alerts Details */}
            {activeModal === 'risk-alerts' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <ShieldAlert className="text-amber-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Active Risk Alerts</h3>
                </div>
                {predictionResults ? (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-slate-800 block">Cardiovascular Risk</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{predictionResults.heartDisease.primaryInsight}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${predictionResults.heartDisease.riskLevel === 'High' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                        {predictionResults.heartDisease.riskLevel}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-slate-800 block">Metabolic Status (Diabetes)</span>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{predictionResults.diabetes.primaryInsight}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${predictionResults.diabetes.riskLevel === 'High' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                        {predictionResults.diabetes.riskLevel}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No active alerts found. Please complete your health check.</p>
                )}
              </div>
            )}

            {/* MODAL 4: Activity Level Details */}
            {activeModal === 'activity' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <TrendingUp className="text-blue-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Activity Level Analysis</h3>
                </div>
                <div className="bg-blue-50/30 border border-blue-100 rounded-2xl p-4 text-xs font-semibold">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Log History</p>
                  <p className="text-xl font-extrabold text-slate-800 mt-0.5">{vitals.exercise}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Physiological Impact</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                    Physical activity keeps capillary walls flexible, controls cellular insulin resistance, and burns excess lipids. Low exercise frequency directly raises vascular restriction scores.
                  </p>
                </div>
              </div>
            )}

            {/* MODAL 5: Cardiovascular Health Insight Details */}
            {activeModal === 'insight-cardio' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <ShieldCheck className="text-teal-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Cardiovascular Health Overview</h3>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl space-y-2.5 text-xs font-semibold">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Resting Heart Rate:</span>
                    <span className="text-slate-800">{vitals.heartRate} bpm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Arterial Blood Pressure:</span>
                    <span className="text-slate-800">{vitals.bloodPressure} mmHg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Exercise Habits:</span>
                    <span className="text-slate-800">{vitals.exercise}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Smoking Status:</span>
                    <span className="text-slate-800">{vitals.smoking}</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">AI Explanation</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                    The heart disease insight evaluates systemic vascular friction based on your blood pressure. Smoking and lack of regular exercise multiply risk factors by increasing arterial restriction.
                  </p>
                </div>
                <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-100 text-xs text-rose-800 font-semibold leading-relaxed">
                  ⚠️ <strong>Clinical Note:</strong> If resting pulse exceeds 120 bpm or systolic pressure stays above 140 mmHg, consult a qualified physician for clinical assessment.
                </div>
              </div>
            )}

            {/* MODAL 6: Metabolic Status Insight Details */}
            {activeModal === 'insight-metabolic' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <HeartPulse className="text-amber-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Metabolic Status Details</h3>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl space-y-2.5 text-xs font-semibold">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fasting Blood Glucose:</span>
                    <span className="text-slate-800">{vitals.bloodSugar} mg/dL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Calculated BMI Index:</span>
                    <span className="text-slate-800">{bmi}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Exercise Habits:</span>
                    <span className="text-slate-800">{vitals.exercise}</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">AI Explanation</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                    Metabolic dysfunction refers to the body's inability to process glucose correctly. Higher BMI parameters and low exercise patterns reduce cellular insulin receptiveness, driving risk factors.
                  </p>
                </div>
              </div>
            )}

            {/* MODAL 7: Blood Pressure Insight Details */}
            {activeModal === 'insight-bp' && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-100">
                  <Info className="text-blue-500" size={22} />
                  <h3 className="text-lg font-bold text-slate-900">Blood Pressure Analysis</h3>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl space-y-2.5 text-xs font-semibold">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Arterial Pressure:</span>
                    <span className="text-slate-800">{vitals.bloodPressure} mmHg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Systolic Level:</span>
                    <span className="text-slate-800">{vitals.bloodPressure.split('/')[0]} mmHg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Diastolic Level:</span>
                    <span className="text-slate-800">{vitals.bloodPressure.split('/')[1]} mmHg</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Interpretation</h4>
                  <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                    Pressures below 120/80 mmHg indicate healthy arterial elasticity. Pressures consistently above 130 mmHg suggest vascular stress which forces the heart muscle to pump with higher resistance.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
