import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Activity, Heart, Droplet, User, Calendar, Plus, Check, ChevronDown, Sparkles } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
import { useHealthContext } from '../../context/HealthContext';
import { generatePrediction } from '../../utils/mockAIEngine';

const SYMPTOMS_LIST = [
  'Headache', 'Fever', 'Fatigue', 'Nausea', 
  'Shortness of Breath', 'Dizziness', 'Chest Pain', 'Frequent Urination'
];

export function HealthDetailsForm() {
  const navigate = useNavigate();
  const { setAssessmentData, setPredictionResults, addPredictionToHistory, addNotification } = useHealthContext();
  
  // Wizard Steps: 1 = Demographics, 2 = Vitals & Lifestyle, 3 = Symptoms
  const [step, setStep] = useState(1);

  // Form State
  const [age, setAge] = useState<number | ''>('');
  const [gender, setGender] = useState('');
  const [height, setHeight] = useState<number | ''>('');
  const [weight, setWeight] = useState<number | ''>('');
  
  const [bloodPressure, setBloodPressure] = useState('');
  const [bloodSugar, setBloodSugar] = useState<number | ''>('');
  const [heartRate, setHeartRate] = useState<number | ''>('');
  const [smokingStatus, setSmokingStatus] = useState('Never');
  const [exerciseFrequency, setExerciseFrequency] = useState('Weekly');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  // Validation states
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Dropdown visibility states
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [showSmokingDropdown, setShowSmokingDropdown] = useState(false);
  const [showExerciseDropdown, setShowExerciseDropdown] = useState(false);

  // Blood pressure automatic formatting
  const handleBPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    const clean = val.replace(/[^\d/]/g, '');
    if (!clean.includes('/') && clean.length > 3) {
      val = `${clean.slice(0, 3)}/${clean.slice(3)}`;
    } else {
      val = clean;
    }
    setBloodPressure(val);
    if (errors.bloodPressure) {
      setErrors(prev => ({ ...prev, bloodPressure: '' }));
    }
  };

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!age) errs.age = 'Age is required';
    else if (age < 1 || age > 120) errs.age = 'Age must be 1-120';

    if (!gender) errs.gender = 'Gender is required';

    if (!height) errs.height = 'Height is required';
    else if (height <= 0) errs.height = 'Must be greater than 0';

    if (!weight) errs.weight = 'Weight is required';
    else if (weight <= 0) errs.weight = 'Must be greater than 0';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    
    // BP validation SYS/DIA
    const bpRegex = /^\d{2,3}\/\d{2,3}$/;
    if (!bloodPressure) errs.bloodPressure = 'Blood pressure is required';
    else if (!bpRegex.test(bloodPressure)) errs.bloodPressure = 'Format: SYS/DIA (e.g. 120/80)';

    // Blood Sugar validation
    const sugarVal = Number(bloodSugar);
    if (!bloodSugar && bloodSugar !== 0) errs.bloodSugar = 'Blood sugar is required';
    else if (sugarVal < 20 || sugarVal > 600) errs.bloodSugar = 'Fasting sugar must be 20-600 mg/dL';

    // Resting Heart Rate validation
    const hrVal = Number(heartRate);
    if (!heartRate) {
      errs.heartRate = 'Heart rate is required';
    } else if (hrVal < 30) {
      errs.heartRate = 'Resting heart rate must be at least 30 bpm.';
    } else if (hrVal > 220) {
      errs.heartRate = 'Resting heart rate cannot exceed 220 bpm.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) {
        setStep(2);
      }
    } else if (step === 2) {
      if (validateStep2()) {
        setStep(3);
      }
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
      setErrors({});
    } else {
      navigate('/dashboard/patient');
    }
  };

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleSubmit = () => {
    const data = {
      age: Number(age),
      gender,
      height: Number(height),
      weight: Number(weight),
      bloodPressure,
      bloodSugar: Number(bloodSugar),
      heartRate: Number(heartRate),
      smokingStatus,
      exerciseFrequency,
      symptoms: selectedSymptoms
    };

    setAssessmentData(data);
    
    // Generate Prediction
    const prediction = generatePrediction(data);
    setPredictionResults(prediction);
    addPredictionToHistory(prediction);

    // Trigger completion notification
    addNotification(
      'AI Prediction Completed',
      'Your health risk assessment reports are now ready.',
      'prediction',
      'success'
    );

    // Route to prediction loading page, which redirects to results
    navigate('/prediction-loading');
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex items-center border-b border-slate-100 z-10">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4 hover:bg-slate-50 transition-colors"
          onClick={handlePrev}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-brand-dark">Health Check</h1>
          <p className="text-xs text-slate-500 font-semibold">Step {step} of 3</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-28">
        
        {/* STEP 1: Basic Demographics */}
        {step === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="mb-2">
              <h2 className="text-xl font-bold text-brand-dark mb-1">About You</h2>
              <p className="text-xs text-slate-500">Provide basic measurements for accurate BMI calculations.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Age</label>
                <input
                  type="number"
                  placeholder="e.g. 30"
                  value={age}
                  onChange={(e) => {
                    setAge(e.target.value === '' ? '' : Number(e.target.value));
                    if (errors.age) setErrors(prev => ({ ...prev, age: '' }));
                  }}
                  className={`w-full bg-white border rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 ${errors.age ? 'border-red-400 bg-red-50/30' : 'border-slate-200'}`}
                />
                {errors.age && <p className="text-[10px] text-red-500 mt-1 font-semibold">⚠️ {errors.age}</p>}
              </div>

              {/* Styled Dropdown for Gender */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Gender</label>
                <button
                  type="button"
                  onClick={() => setShowGenderDropdown(!showGenderDropdown)}
                  className={`w-full bg-white border rounded-xl px-4 py-3 text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-brand-blue/20 ${errors.gender ? 'border-red-400 bg-red-50/30' : 'border-slate-200'}`}
                >
                  <span className={gender ? 'text-slate-800' : 'text-slate-400'}>{gender || 'Select'}</span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {showGenderDropdown && (
                  <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl p-2 space-y-1">
                    {['Male', 'Female', 'Other'].map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setGender(opt);
                          setShowGenderDropdown(false);
                          if (errors.gender) setErrors(prev => ({ ...prev, gender: '' }));
                        }}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${gender === opt ? 'bg-brand-teal/10 text-brand-teal' : 'text-slate-700 hover:bg-slate-50'}`}
                      >
                        <span>{opt}</span>
                        {gender === opt && <Check size={14} className="text-brand-teal" />}
                      </button>
                    ))}
                  </div>
                )}
                {errors.gender && <p className="text-[10px] text-red-500 mt-1 font-semibold">⚠️ {errors.gender}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 175"
                  value={height}
                  onChange={(e) => {
                    setHeight(e.target.value === '' ? '' : Number(e.target.value));
                    if (errors.height) setErrors(prev => ({ ...prev, height: '' }));
                  }}
                  className={`w-full bg-white border rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 ${errors.height ? 'border-red-400 bg-red-50/30' : 'border-slate-200'}`}
                />
                {errors.height && <p className="text-[10px] text-red-500 mt-1 font-semibold">⚠️ {errors.height}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Weight (kg)</label>
                <input
                  type="number"
                  placeholder="e.g. 70"
                  value={weight}
                  onChange={(e) => {
                    setWeight(e.target.value === '' ? '' : Number(e.target.value));
                    if (errors.weight) setErrors(prev => ({ ...prev, weight: '' }));
                  }}
                  className={`w-full bg-white border rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 ${errors.weight ? 'border-red-400 bg-red-50/30' : 'border-slate-200'}`}
                />
                {errors.weight && <p className="text-[10px] text-red-500 mt-1 font-semibold">⚠️ {errors.weight}</p>}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Vitals & Lifestyle */}
        {step === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="mb-2">
              <h2 className="text-xl font-bold text-brand-dark mb-1">Vitals & Lifestyle</h2>
              <p className="text-xs text-slate-500">Inputs are evaluated by the AI engine to calculate cardiovascular and metabolic risks.</p>
            </div>

            <Card className="p-4 bg-white border border-slate-100 shadow-sm rounded-2xl">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mr-3">
                  <Heart size={16} />
                </div>
                <h3 className="text-sm font-bold text-brand-dark">Resting Heart Rate</h3>
              </div>
              <div className="flex items-center">
                <input
                  type="number"
                  placeholder="72"
                  value={heartRate}
                  onChange={(e) => {
                    const rawVal = e.target.value;
                    const clean = rawVal.replace(/\D/g, '');
                    const numVal = clean === '' ? '' : Number(clean);
                    setHeartRate(numVal);
                    
                    let hrError = '';
                    if (clean !== '') {
                      const hr = Number(clean);
                      if (hr < 30) {
                        hrError = 'Resting heart rate must be at least 30 bpm.';
                      } else if (hr > 220) {
                        hrError = 'Resting heart rate cannot exceed 220 bpm.';
                      }
                    } else {
                      hrError = 'Heart rate is required';
                    }
                    setErrors(prev => ({ ...prev, heartRate: hrError }));
                  }}
                  className={`w-24 text-2xl font-bold bg-transparent border-b-2 focus:outline-none pb-1 ${errors.heartRate ? 'border-red-400 text-red-600' : 'border-slate-200 focus:border-brand-teal'}`}
                />
                <span className="text-slate-400 ml-2 font-semibold">bpm</span>
              </div>
              {errors.heartRate && (
                <p className="text-[11px] text-red-500 mt-2 font-semibold flex items-center">
                  ⚠️ {errors.heartRate}
                </p>
              )}
            </Card>

            <Card className="p-4 bg-white border border-slate-100 shadow-sm rounded-2xl">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mr-3">
                  <Droplet size={16} />
                </div>
                <h3 className="text-sm font-bold text-brand-dark">Blood Pressure</h3>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="120/80"
                  value={bloodPressure}
                  onChange={handleBPChange}
                  className={`w-32 text-2xl font-bold bg-transparent border-b-2 focus:outline-none pb-1 ${errors.bloodPressure ? 'border-red-400 text-red-600' : 'border-slate-200 focus:border-brand-teal'}`}
                />
                <span className="text-slate-400 ml-2 font-semibold">mmHg</span>
              </div>
              {errors.bloodPressure && (
                <p className="text-[11px] text-red-500 mt-2 font-semibold">
                  ⚠️ {errors.bloodPressure}
                </p>
              )}
            </Card>

            <Card className="p-4 bg-white border border-slate-100 shadow-sm rounded-2xl">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mr-3">
                  <Activity size={16} />
                </div>
                <h3 className="text-sm font-bold text-brand-dark">Fasting Blood Sugar</h3>
              </div>
              <div className="flex items-center">
                <input
                  type="number"
                  placeholder="e.g. 95"
                  value={bloodSugar}
                  onChange={(e) => {
                    setBloodSugar(e.target.value === '' ? '' : Number(e.target.value));
                    if (errors.bloodSugar) setErrors(prev => ({ ...prev, bloodSugar: '' }));
                  }}
                  className={`w-24 text-2xl font-bold bg-transparent border-b-2 focus:outline-none pb-1 ${errors.bloodSugar ? 'border-red-400 text-red-600' : 'border-slate-200 focus:border-brand-teal'}`}
                />
                <span className="text-slate-400 ml-2 font-semibold">mg/dL</span>
              </div>
              {errors.bloodSugar && (
                <p className="text-[11px] text-red-500 mt-2 font-semibold">
                  ⚠️ {errors.bloodSugar}
                </p>
              )}
            </Card>

            {/* Custom Dropdown: Smoking Status */}
            <div className="relative">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Smoking Status</label>
              <button
                type="button"
                onClick={() => {
                  setShowSmokingDropdown(!showSmokingDropdown);
                  setShowExerciseDropdown(false);
                }}
                className="w-full bg-slate-50/50 border-l-4 border-l-slate-400 border-y border-r border-slate-200 rounded-xl px-4 py-3 text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none"
              >
                <span className="font-semibold">{smokingStatus}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              {showSmokingDropdown && (
                <div className="absolute z-55 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl p-2 space-y-1">
                  {['Never', 'Former', 'Current'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSmokingStatus(opt);
                        setShowSmokingDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${smokingStatus === opt ? 'bg-slate-100 text-slate-800 border-l-4 border-l-slate-500' : 'text-slate-705 hover:bg-slate-50'}`}
                    >
                      <span>{opt}</span>
                      {smokingStatus === opt && <Check size={14} className="text-slate-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Dropdown: Exercise Frequency */}
            <div className="relative">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Exercise Frequency</label>
              <button
                type="button"
                onClick={() => {
                  setShowExerciseDropdown(!showExerciseDropdown);
                  setShowSmokingDropdown(false);
                }}
                className="w-full bg-teal-50/10 border-l-4 border-l-brand-teal border-y border-r border-slate-200 rounded-xl px-4 py-3 text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none"
              >
                <span className="font-semibold">{exerciseFrequency}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              {showExerciseDropdown && (
                <div className="absolute z-55 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl p-2 space-y-1">
                  {['Never', 'Rarely', 'Weekly', 'Daily'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setExerciseFrequency(opt);
                        setShowExerciseDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${exerciseFrequency === opt ? 'bg-teal-50 text-teal-750 border-l-4 border-l-brand-teal' : 'text-slate-705 hover:bg-slate-50'}`}
                    >
                      <span>{opt}</span>
                      {exerciseFrequency === opt && <Check size={14} className="text-brand-teal" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* STEP 3: Current Symptoms */}
        {step === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="mb-2">
              <h2 className="text-xl font-bold text-brand-dark mb-1">Current Symptoms</h2>
              <p className="text-xs text-slate-500">Toggle symptoms you have experienced in the last 7 days.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {SYMPTOMS_LIST.map(sym => {
                const active = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => handleSymptomToggle(sym)}
                    className={`p-3 rounded-2xl text-left border flex flex-col justify-between h-20 transition-all ${active ? 'bg-brand-teal/10 border-brand-teal text-brand-teal shadow-sm shadow-brand-teal/5' : 'bg-white border-slate-200 hover:border-brand-teal/40 text-slate-700'}`}
                  >
                    <span className="text-xs font-bold leading-tight">{sym}</span>
                    <div className="flex justify-end w-full">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[8px] font-bold ${active ? 'bg-brand-teal border-brand-teal text-white' : 'border-slate-300 bg-white'}`}>
                        {active && '✓'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start mt-4">
              <Sparkles size={16} className="text-brand-teal mr-2.5 mt-0.5 shrink-0" />
              <p className="text-[10px] text-slate-500 leading-relaxed font-semibold">
                Our model maps these symptom flags to patient historical patterns to assign classification certainty.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-6 rounded-b-[2.5rem] flex gap-4 z-20">
        {step > 1 && (
          <Button 
            variant="ghost" 
            className="flex-1"
            onClick={handlePrev}
          >
            Back
          </Button>
        )}
        <Button 
          className="flex-1"
          onClick={step < 3 ? handleNext : handleSubmit}
        >
          {step === 3 ? 'Generate AI Prediction' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}