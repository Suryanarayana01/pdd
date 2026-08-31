import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, HelpCircle, X, ExternalLink, Lightbulb, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { Button } from '../../components/ds/Button';
import { useHealthContext } from '../../context/HealthContext';

type TabType = 'diabetes' | 'hypertension' | 'heartDisease';

export function ExplainPrediction() {
  const navigate = useNavigate();
  const { predictionResults } = useHealthContext();
  const [activeTab, setActiveTab] = useState<TabType>('diabetes');
  const [showLearnMore, setShowLearnMore] = useState(false);

  if (!predictionResults) {
    return (
      <div className="w-full h-full bg-brand-surface flex flex-col items-center justify-center p-6 text-center">
        <Info size={48} className="text-slate-300 mb-4 animate-bounce" />
        <h2 className="text-lg font-bold text-brand-dark mb-2">No Reports Found</h2>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">Complete your health assessment first to view explainable AI insights.</p>
        <Button onClick={() => navigate('/assessment')}>Take Assessment</Button>
      </div>
    );
  }

  const prediction = predictionResults[activeTab];

  // Map tab IDs to titles
  const tabTitles: Record<TabType, string> = {
    diabetes: 'Diabetes',
    hypertension: 'Hypertension',
    heartDisease: 'Heart Disease'
  };

  // Get detailed medical knowledge in simple terms for the "Learn More" view
  const getLearnMoreContent = (tab: TabType) => {
    switch (tab) {
      case 'diabetes':
        return {
          title: 'Understanding Diabetes Risk',
          definition: 'Diabetes is a chronic metabolic condition where the body cannot regulate glucose (sugar) levels in the blood effectively.',
          reasons: 'The AI calculated this risk based on your glucose (sugar) intake indicators, weight-to-height ratio (BMI), and lifestyle routines.',
          factors: [
            { name: 'Blood Sugar', desc: 'Represents concentration of sugar in the blood. High fasting values indicate early insulin resistance.' },
            { name: 'BMI', desc: 'Body Mass Index. Higher BMI implies lipid stress, which reduces insulin receptivity in cells.' },
            { name: 'Activity Level', desc: 'Regular muscle movement processes blood glucose for energy, protecting the body.' }
          ],
          actions: 'Focus on consuming complex fiber (vegetables, grains) instead of simple sugars. Try to achieve 30 minutes of walking daily.',
          advisory: 'A fasting blood sugar above 126 mg/dL or HbA1c above 6.5% on multiple tests warrants clinical review by a doctor.'
        };
      case 'hypertension':
        return {
          title: 'Understanding Hypertension Risk',
          definition: 'Hypertension, or high blood pressure, means the force of blood pushing against your artery walls is consistently too high, straining your blood vessels.',
          reasons: 'The AI evaluated vascular pressure markers combined with vascular elasticity factors related to age and lifestyle variables.',
          factors: [
            { name: 'Blood Pressure', desc: 'The physical pressure on arteries. Sustained high pressure causes vascular thickening.' },
            { name: 'Age', desc: 'Blood vessels naturally lose elasticity over time, contributing to pressure build-ups.' },
            { name: 'Smoking', desc: 'Nicotine contracts blood vessels instantly, elevating arterial friction.' }
          ],
          actions: 'Reduce daily table salt intake. Avoid processed canned foods. Practice breathing drills to promote vascular relaxation.',
          advisory: 'If blood pressure exceeds 140/90 mmHg consistently, consult a healthcare provider for an official diagnostic check.'
        };
      case 'heartDisease':
        return {
          title: 'Understanding Heart Disease Risk',
          definition: 'Cardiovascular disease includes several conditions affecting the structure and pumping efficiency of the heart muscle.',
          reasons: 'The AI correlated compounding vascular parameters (blood pressure), direct somatic flags (symptoms), and lifestyle conditions.',
          factors: [
            { name: 'Blood Pressure', desc: 'High pressure forces the heart muscle to pump harder, causing ventricular fatigue.' },
            { name: 'Symptoms', desc: 'Flags like shortness of breath or dizziness point to structural or circulatory indicators.' },
            { name: 'Activity Level', desc: 'Aerobic exercise builds heart muscle capillary networks, preserving pump performance.' }
          ],
          actions: 'Focus on eating healthy fats (olive oil, avocados, nuts) and maintaining 150 minutes of light cardio weekly.',
          advisory: 'Sustained chest pain, radiating shoulder pain, or unexplained severe breathlessness require immediate emergency screening.'
        };
    }
  };

  const learnContent = getLearnMoreContent(activeTab);

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center border-b border-slate-100 bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/patient')}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-brand-dark">Explainable AI</h1>
          <p className="text-xs text-slate-500 font-semibold">How predictions were calculated</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex bg-white px-6 py-2 border-b border-slate-100 justify-between items-center z-10 shadow-sm">
        {(Object.keys(tabTitles) as TabType[]).map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`pb-2 px-3 text-xs font-bold border-b-2 transition-all ${activeTab === t ? 'border-brand-teal text-brand-teal' : 'border-transparent text-slate-400'}`}
          >
            {tabTitles[t]}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-28 space-y-6">
        
        {/* SHAP Introduction Banner */}
        <div className="bg-brand-blue/5 border border-brand-blue/10 rounded-2xl p-4 flex items-start">
          <Info size={18} className="text-brand-blue mt-0.5 mr-3 shrink-0" />
          <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">
            This module represents parameter impact weightings. Positive weights push the score towards high risk, while negative weights decrease risk.
          </p>
        </div>

        {/* Feature Importance Card */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Feature Weighting Breakdown
          </h3>
          <Card className="p-5 bg-white border border-slate-100 shadow-sm">
            <div className="flex justify-between text-[8px] font-bold text-slate-400 mb-4 border-b border-slate-100 pb-2.5">
              <span>DECREASES RISK</span>
              <span>INCREASES RISK</span>
            </div>

            <div className="space-y-5 relative">
              {/* Center partition line */}
              <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-200 -z-10"></div>

              {prediction.contributingFactors.map((factor, index) => {
                const isPositive = factor.weight >= 0;
                const absWeight = Math.abs(factor.weight);
                // Convert weight to percentage width (e.g. max weight is 30, so multiply by 2.5 for 75% width max)
                const widthPercent = `${Math.min(90, Math.max(10, absWeight * 2.5))}%`;

                return (
                  <div key={index} className="flex items-center">
                    {/* Left half: Negative weights (reducing risk) */}
                    <div className="w-1/2 pr-3 flex justify-end items-center">
                      {!isPositive && (
                        <>
                          <span className="text-[10px] font-bold text-brand-blue mr-2">
                            {factor.weight}
                          </span>
                          <div 
                            className="h-4 bg-brand-blue rounded-l-md" 
                            style={{ width: widthPercent }}
                          ></div>
                        </>
                      )}
                    </div>

                    {/* Mid feature label */}
                    <div className="text-center px-1 shrink-0 z-10 bg-white">
                      <span className="text-[10px] font-bold text-slate-800 border border-slate-100 rounded-md px-1.5 py-0.5 bg-slate-50">
                        {factor.name}
                      </span>
                    </div>

                    {/* Right half: Positive weights (increasing risk) */}
                    <div className="w-1/2 pl-3 flex items-center">
                      {isPositive && (
                        <>
                          <div 
                            className="h-4 bg-rose-400 rounded-r-md" 
                            style={{ width: widthPercent }}
                          ></div>
                          <span className="text-[10px] font-bold text-rose-500 ml-2">
                            +{factor.weight}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Explainable AI summary */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
            Interpretation Summary
          </h3>
          <Card className="p-4 bg-slate-50 border-none rounded-2xl">
            <p className="text-xs text-slate-600 font-semibold leading-relaxed">
              {prediction.primaryInsight}
            </p>
          </Card>
        </div>

        {/* Learn More Action Button */}
        <Button 
          fullWidth 
          variant="outline" 
          className="border-brand-teal text-brand-teal hover:bg-brand-teal/5 font-bold"
          onClick={() => setShowLearnMore(true)}
        >
          <HelpCircle size={16} className="mr-2" /> Learn More About this Risk
        </Button>

      </div>

      {/* Dynamic Detailed Info Drawer/Overlay */}
      {showLearnMore && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col justify-end">
          <div className="bg-white rounded-t-[2.5rem] max-h-[85%] overflow-y-auto p-6 space-y-6 shadow-2xl animate-slideUp">
            
            {/* Drawer Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-brand-dark flex items-center">
                <ShieldCheck size={20} className="text-brand-teal mr-2" /> {learnContent.title}
              </h2>
              <button 
                onClick={() => setShowLearnMore(false)}
                className="p-1 bg-slate-100 rounded-full text-slate-500 hover:text-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Explanation body */}
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-1">What is this condition?</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {learnContent.definition}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-1">Why did the AI assign this score?</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {learnContent.reasons}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2">How your inputs affected the score</h4>
                <div className="space-y-2.5">
                  {learnContent.factors.map((f, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start">
                      <div className="w-1.5 h-1.5 bg-brand-teal rounded-full mt-1.5 mr-2 shrink-0"></div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 block mb-0.5">{f.name}</span>
                        <span className="text-[10px] text-slate-500 font-semibold leading-relaxed block">{f.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-100">
                <h4 className="text-xs font-bold text-brand-teal flex items-center mb-1">
                  <Lightbulb size={14} className="mr-1.5" /> What you can do
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {learnContent.actions}
                </p>
              </div>

              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 text-[10px] text-amber-800 leading-relaxed font-semibold">
                ⚠️ <strong>Clinical Advisory:</strong> {learnContent.advisory}
              </div>
            </div>

            <Button 
              fullWidth 
              onClick={() => {
                setShowLearnMore(false);
                navigate('/consultation/doctors');
              }}
            >
              Consult Clinical Specialist
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}