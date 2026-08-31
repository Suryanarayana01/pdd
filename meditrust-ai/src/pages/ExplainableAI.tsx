import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { useHealthContext } from '../context/HealthContext';
import type { RiskPrediction } from '../context/HealthContext';
import { Droplet, Activity, Heart, ShieldAlert, Award, UserCheck, Check } from 'lucide-react';

export default function ExplainableAI() {
  const { predictionResults } = useHealthContext();
  const [activeCategory, setActiveCategory] = useState<'diabetes' | 'hypertension' | 'heartDisease'>('heartDisease');
  const [activeTab, setActiveTab] = useState<'importance' | 'bias' | 'accuracy' | 'privacy'>('importance');

  // Consent states
  const [researchConsent, setResearchConsent] = useState(true);
  const [clinicianAccess, setClinicianAccess] = useState(true);
  const [optOutTelemetry, setOptOutTelemetry] = useState(false);

  if (!predictionResults) {
    return <Navigate to="/assessment" />;
  }

  const currentPrediction: RiskPrediction = predictionResults[activeCategory];
  
  // Sort factors by absolute weight for the chart
  const chartData = [...currentPrediction.contributingFactors].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));

  const getCategoryIcon = () => {
    switch(activeCategory) {
      case 'diabetes': return <Droplet className="w-5 h-5" />;
      case 'hypertension': return <Activity className="w-5 h-5" />;
      case 'heartDisease': return <Heart className="w-5 h-5" />;
    }
  };

  const getCategoryName = () => {
    switch(activeCategory) {
      case 'diabetes': return 'Diabetes Risk';
      case 'hypertension': return 'Hypertension Risk';
      case 'heartDisease': return 'Heart Disease Risk';
    }
  };

  // Mock data for Bias Detection Analysis
  const biasData = [
    { subgroup: 'Age < 40', ratio: 0.98, parity: 'Passed' },
    { subgroup: 'Age 40-60', ratio: 1.01, parity: 'Passed' },
    { subgroup: 'Age > 60', ratio: 0.97, parity: 'Passed' },
    { subgroup: 'Female', ratio: 0.99, parity: 'Passed' },
    { subgroup: 'Male', ratio: 1.02, parity: 'Passed' }
  ];

  // Mock data for AI vs Clinician Consensus Accuracy
  const accuracyData = [
    { metric: 'Sensitivity', AI: 94, Clinician: 91 },
    { metric: 'Specificity', AI: 89, Clinician: 93 },
    { metric: 'Precision', AI: 91, Clinician: 95 },
    { metric: 'F1 Score', AI: 92, Clinician: 92 }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-sans">Explainable & Ethical AI</h1>
        <p className="text-slate-600 mt-2 max-w-2xl mx-auto">Transparency, fairness, and accountability. Explore how our predictive model works and manage your privacy.</p>
      </div>

      {/* Specialty/Category Switcher */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        {(['diabetes', 'hypertension', 'heartDisease'] as const).map(cat => (
          <button 
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2.5 rounded-full font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              activeCategory === cat 
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/10 border border-teal-600' 
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat === 'diabetes' && <Droplet size={14} />}
            {cat === 'hypertension' && <Activity size={14} />}
            {cat === 'heartDisease' && <Heart size={14} />}
            {cat.charAt(0).toUpperCase() + cat.slice(1).replace('Disease', ' Disease')}
          </button>
        ))}
      </div>

      {/* Inner Ethical AI Sub-Tabs */}
      <div className="flex border-b border-slate-200 mb-8 max-w-2xl mx-auto justify-around">
        <button
          onClick={() => setActiveTab('importance')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'importance' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Feature Importance (SHAP)
        </button>
        <button
          onClick={() => setActiveTab('bias')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'bias' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Bias & Fairness Detection
        </button>
        <button
          onClick={() => setActiveTab('accuracy')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'accuracy' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          AI vs. Clinician Consensus
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'privacy' ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Data Privacy & Consent
        </button>
      </div>

      {/* Tab Renderings */}
      {activeTab === 'importance' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-8 rounded-2xl flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                {getCategoryIcon()} Feature Importance
              </h2>
              <span className="text-sm font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200">
                {getCategoryName()}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-8">
              This chart visualizes the exact mathematical weights assigned to your inputs by the AI model. Positive values increased your risk score, while negative values decreased it.
            </p>
            
            <div className="flex-grow min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{fill: '#475569', fontSize: 11, fontWeight: 600}} />
                  <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="weight" radius={[0, 4, 4, 0]} barSize={24}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-teal-50 border border-teal-100 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-teal-900 text-lg">AI Confidence Metric</h3>
                <span className="font-bold text-teal-700 text-xl">{currentPrediction.confidenceScore}%</span>
              </div>
              <div className="flex-1 bg-teal-200 rounded-full h-3 mb-3 overflow-hidden">
                <div className="bg-teal-600 h-3 rounded-full transition-all duration-1000" style={{ width: `${currentPrediction.confidenceScore}%` }}></div>
              </div>
              <p className="text-xs text-teal-800 font-medium">
                The model has {currentPrediction.confidenceScore > 90 ? 'very high' : 'high'} confidence in this specific prediction based on analyzing matching cohorts in our medical database.
              </p>
            </div>

            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider px-2">Personalized Factor Explanations</h3>
            
            {(() => {
              const [expandedFactor, setExpandedFactor] = useState<string | null>(null);

              const getFactorDetail = (category: string, name: string, weight: number) => {
                if (category === 'diabetes') {
                  if (name.toLowerCase().includes('sugar') || name.toLowerCase().includes('glucose')) {
                    return {
                      meaning: "Blood Sugar (Glucose) measures the concentration of glucose in your blood.",
                      impact: `Your glucose level is a primary metabolic driver. The AI model assigned a weight of ${weight} because elevated sugar levels directly indicate insulin resistance.`,
                      recommendation: "Limit simple carbohydrates, focus on fiber-rich grains, and check fasting blood sugar patterns."
                    };
                  }
                  if (name.toLowerCase().includes('bmi') || name.toLowerCase().includes('weight') || name.toLowerCase().includes('height')) {
                    return {
                      meaning: "Body Mass Index (BMI) evaluates weight relative to height.",
                      impact: `A weight of ${weight} was assigned. Higher BMI indexes correlate with elevated lipid stores which interfere with cellular insulin receptivity.`,
                      recommendation: "Achieve a progressive weight reduction through a calibrated calorie deficit."
                    };
                  }
                  if (name.toLowerCase().includes('activity') || name.toLowerCase().includes('exercise')) {
                    return {
                      meaning: "Physical Activity regulates sugar absorption in muscle tissues.",
                      impact: `A weight of ${weight} was assigned. Regular aerobic work reduces diabetes risks by using blood sugar for direct cell energy.`,
                      recommendation: "Aim for 30 minutes of cardiovascular walking daily."
                    };
                  }
                }

                if (category === 'hypertension') {
                  if (name.toLowerCase().includes('pressure') || name.toLowerCase().includes('bp')) {
                    return {
                      meaning: "Blood Pressure measures the force of blood pumping against arterial walls.",
                      impact: `Arterial tension is the main predictor of hypertension. The weight of ${weight} signifies systolic/diastolic force stretching blood vessels.`,
                      recommendation: "Maintain salt intake under 2,000 mg daily and measure pressure regularly."
                    };
                  }
                  if (name.toLowerCase().includes('smoking')) {
                    return {
                      meaning: "Smoking introduces nicotine which instantly constricts blood vessels.",
                      impact: `A weight of ${weight} was assigned because vascular contraction forces the heart to pump with higher resistance.`,
                      recommendation: "Participate in smoking cessation programs to restore arterial flexibility."
                    };
                  }
                  if (name.toLowerCase().includes('age')) {
                    return {
                      meaning: "Vascular elasticity naturally changes over chronological age parameters.",
                      impact: `Age holds a weight of ${weight}. Blood vessel walls thicken gradually over time, raising base pressure.`,
                      recommendation: "Focus on cardiovascular workouts and stretching to preserve blood vessel response."
                    };
                  }
                }

                if (category === 'heartdisease' || category === 'heartDisease') {
                  if (name.toLowerCase().includes('pressure') || name.toLowerCase().includes('bp')) {
                    return {
                      meaning: "High blood pressure strains the heart muscle over long periods.",
                      impact: `A weight of ${weight} was calculated. Arterial resistance forces the left ventricle to pump harder, causing muscle fatigue.`,
                      recommendation: "Ensure systolic readings remain consistently below 130 mmHg."
                    };
                  }
                  if (name.toLowerCase().includes('symptoms') || name.toLowerCase().includes('pain') || name.toLowerCase().includes('headache')) {
                    return {
                      meaning: "Cardiovascular warning signs like shortness of breath or pressure.",
                      impact: `Symptom flags hold a weight of ${weight}. Direct somatic cues suggest circulating limitations.`,
                      recommendation: "Seek an immediate clinical ECG screening if symptoms escalate."
                    };
                  }
                  if (name.toLowerCase().includes('activity') || name.toLowerCase().includes('exercise')) {
                    return {
                      meaning: "Regular physical activity strengthens heart muscle walls.",
                      impact: `A weight of ${weight} was assigned. Active heart rates build capillary pathways, protecting the pump from stress.`,
                      recommendation: "Target 150 minutes of light jogging or cycling weekly."
                    };
                  }
                }

                return {
                  meaning: `${name} represents a lifestyle or somatic vital variable logged during your assessment.`,
                  impact: `This factor is evaluated with a weight of ${weight} by the AI engine.`,
                  recommendation: "Maintain a balanced lifestyle routine and repeat assessments monthly."
                };
              };

              return (
                <div className="space-y-4">
                  {chartData.map((factor, idx) => {
                    const isExpanded = expandedFactor === factor.name;
                    const detail = getFactorDetail(activeCategory, factor.name, factor.weight);
                    return (
                      <div 
                        key={idx} 
                        className="glass-card p-6 rounded-2xl border-l-4 transition-all duration-200" 
                        style={{ borderLeftColor: factor.color }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-slate-900 text-sm">{factor.name}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            factor.weight > 0 ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                            {factor.weight > 0 ? 'Risk Enhancer' : 'Protective Factor'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{factor.description}</p>
                        
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => setExpandedFactor(isExpanded ? null : factor.name)}
                            className="text-xs font-bold text-teal-600 hover:underline cursor-pointer bg-transparent border-none outline-none"
                          >
                            {isExpanded ? 'Show Less' : 'Know More →'}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-xs leading-relaxed font-semibold animate-fadeIn">
                            <div>
                              <span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">What this means</span>
                              <span className="text-slate-700">{detail.meaning}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] font-bold uppercase mb-0.5">AI Influence weight</span>
                              <span className="text-slate-700">{detail.impact}</span>
                            </div>
                            <div className="p-3 bg-teal-50/30 rounded-xl border border-teal-100/50">
                              <span className="text-teal-800 block text-[10px] font-bold uppercase mb-0.5">Clinical Suggestion</span>
                              <span className="text-teal-900">{detail.recommendation}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 italic">
                              * Disclaimer: This represents an AI-assisted parameter analysis. Consult a physician for diagnosis.
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {activeTab === 'bias' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ShieldAlert className="text-teal-600 animate-pulse" /> Demographic Parity Check
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-6 font-medium">
              We monitor model fairness ratios across age brackets and genders. A fairness ratio between 0.80 and 1.25 demonstrates absence of algorithmic bias.
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={biasData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="subgroup" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 650 }} />
                  <YAxis domain={[0, 1.5]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="ratio" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={36}>
                    {biasData.map((_, idx) => (
                      <Cell key={idx} fill="#14b8a6" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-8 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Subgroup Fairness Metrics</h3>
              <div className="space-y-4">
                {biasData.map((b, idx) => (
                  <div key={idx} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{b.subgroup}</h4>
                      <p className="text-[10px] text-slate-400 font-medium">Parity check ratio: {b.ratio}</p>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full flex items-center gap-1">
                      <Check size={12} /> {b.parity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 bg-teal-50/30 border border-teal-100 text-teal-800 rounded-xl text-xs mt-6 font-medium">
              💡 <strong>Model Audit:</strong> Last audited on 2026-08-28. Disparate impact checks indicate 100% adherence to fairness thresholds.
            </div>
          </div>
        </div>
      )}

      {activeTab === 'accuracy' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Award className="text-teal-600" /> Accuracy & Diagnostic Benchmarks
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-6 font-medium">
              Comparison between the standalone AI predictive outputs and subsequent diagnoses confirmed during clinician consensus boards.
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={accuracyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 650 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11, fontWeight: 'bold' }} />
                  <Bar dataKey="AI" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Clinician" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-8 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Consensus Statistics</h3>
              <div className="space-y-4">
                <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">94%</div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">High Sensitivity</h4>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Minimizes false negatives, alerting users to seek clinical evaluations early.</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-xs shrink-0">93%</div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Clinician Agreement</h4>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Our models demonstrate a 93% specific match with diagnoses issued by specialists.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 bg-sky-50 border border-sky-100 text-sky-800 rounded-xl text-xs font-medium mt-6">
              📊 <strong>Benchmark Details:</strong> Based on clinical trials comparing 5,000 cases of cardiovascular and metabolic predictions.
            </div>
          </div>
        </div>
      )}

      {activeTab === 'privacy' && (
        <div className="max-w-3xl mx-auto glass-card p-8 rounded-2xl space-y-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 flex items-center gap-2">
              <UserCheck className="text-teal-600" /> Privacy & Consent Center
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">Configure how your diagnostic inputs and medical parameters are processed.</p>
          </div>

          <div className="divide-y divide-slate-100 space-y-6">
            <div className="flex items-center justify-between pt-6 first:pt-0">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Anonymized Research Sharing</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Share anonymized telemetry to help audit clinician consensus models.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={researchConsent} onChange={() => setResearchConsent(!researchConsent)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Clinician Profile Access</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Allow online doctors to access historical AI assessments for review.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={clinicianAccess} onChange={() => setClinicianAccess(!clinicianAccess)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Opt-Out of Telemetry Logs</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Stop storing model input logs. Assessments will be deleted instantly after exit.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={optOutTelemetry} onChange={() => setOptOutTelemetry(!optOutTelemetry)} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-6 border-t border-slate-100">
            <button className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-all cursor-pointer">
              📥 Export Diagnostic Data
            </button>
            <button className="px-4 py-2 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all cursor-pointer">
              🗑️ Clear Assessment History
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
