import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Activity, AlertCircle, ChevronDown, Check, CheckCircle2, Microscope, Brain } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import type { AssessmentData, PredictionResults } from '../context/HealthContext';
import { generatePrediction, withExtendedPredictions } from '../utils/mockAIEngine';
import { classifyBmiWho, computeBmi, parseBloodPressureSafe, toOptionalNumber } from '../utils/clinicalEvaluation';

const defaultData: AssessmentData = {
  age: '',
  gender: '',
  height: '',
  weight: '',
  bloodPressure: '',
  bloodSugar: '',
  glucoseType: 'Fasting',
  heartRate: '',
  smokingStatus: 'Never',
  exerciseFrequency: 'Weekly',
  symptoms: [],
  familyHistory: '',
  totalCholesterol: '',
  hdlCholesterol: '',
  ldlCholesterol: '',
  hba1c: '',
  serumCreatinine: '',
  egfr: '',
  uacr: '',
  spo2: '',
  previousMedicalHistory: '',
  medicationHistory: '',
  strokeTiaHistory: false,
  atrialFibrillationHistory: false,
  respiratoryHistory: '',
  moodState: 'Balanced / Neutral',
  stressLevel: 4,
  sleepHours: '7',
  sleepQuality: 'Restful',
  socialEngagement: 'Moderate',
  focusEnergy: 'Moderate',
  behavioralTriggers: ''
};

const MOOD_OPTIONS = [
  'Calm & Positive',
  'Balanced / Neutral',
  'Stressed / Overwhelmed',
  'Anxious / Restless',
  'Low / Depressed',
  'Irritable / Exhausted',
];

const SLEEP_QUALITY_OPTIONS = ['Restful', 'Light / Fragmented', 'Poor / Insomnia'];
const SOCIAL_OPTIONS = ['Active & Connected', 'Moderate', 'Withdrawn / Isolated'];
const FOCUS_OPTIONS = ['High Focus & Energy', 'Moderate', 'Low Motivation / Brain Fog'];

const MENTAL_BEHAVIORAL_INDICATORS = [
  'Persistent Sadness or Hopelessness',
  'Excessive Worry or Panic',
  'Loss of Interest (Anhedonia)',
  'Emotional Exhaustion / Burnout',
  'Difficulty Concentrating',
  'Social Withdrawal',
  'Self-Harm or Crisis Thoughts',
];

const SYMPTOMS_LIST = [
  'Headache',
  'Fever',
  'Fatigue',
  'Nausea',
  'Shortness of Breath',
  'Dizziness',
  'Chest Pain',
  'Frequent Urination',
  'Excessive Thirst',
  'Blurred Vision',
  'Unexplained Weight Loss',
  'Slow-Healing Wounds',
  'Tingling or Numbness',
  'Palpitations',
  'Swelling in Legs or Ankles',
  'Sweating or Cold Sweats',
  'Persistent Cough',
  'Sore Throat',
  'Body Aches',
  'Joint Pain',
  'Abdominal Pain',
  'Loss of Appetite',
  'Vomiting',
  'Difficulty Sleeping (Insomnia)'
];

const SMOKING_OPTIONS = [
  { value: 'Never', label: 'Never', description: 'Has never smoked.' },
  { value: 'Former', label: 'Former', description: 'Smoked previously but has quit.' },
  { value: 'Current', label: 'Current', description: 'Currently smokes.' }
];

const EXERCISE_OPTIONS = [
  { value: 'Never', label: 'Never', description: 'No regular exercise or sedentary routine.' },
  { value: 'Rarely', label: 'Rarely', description: 'Less than once per week.' },
  { value: 'Weekly', label: 'Weekly', description: '1 to 2 times per week.' },
  { value: '3–5 times per week', label: '3–5 times per week', description: 'Moderate regular workouts.' },
  { value: 'Daily', label: 'Daily', description: 'Active physical workout every day.' }
];

const ErrorMsg = ({ msg }: { msg?: string }) => {
  if (!msg) return null;
  return (
    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
      <AlertCircle size={12} /> {msg}
    </p>
  );
};

const formatBloodPressure = (value: string, oldValue: string): string => {
  // If the user is deleting the slash
  if (oldValue.endsWith('/') && value.length < oldValue.length && !value.endsWith('/')) {
    const parts = oldValue.split('/');
    return parts[0].replace(/\D/g, '').slice(0, -1);
  }

  // Remove any character that is not a digit or slash
  let clean = value.replace(/[^\d/]/g, '');
  
  // If there is no slash but raw digits are longer than 3, split them automatically
  if (!clean.includes('/') && clean.length > 3) {
    clean = `${clean.slice(0, 3)}/${clean.slice(3)}`;
  }
  
  const parts = clean.split('/');

  // Systolic part (before first slash, or first 3 digits if no slash)
  const sys = parts[0].replace(/\D/g, '').slice(0, 3);
  const dia = parts.slice(1).join('').replace(/\D/g, '').slice(0, 3);

  // If there is no slash in the input but systolic length is 3, automatically append slash
  if (parts.length === 1) {
    if (sys.length === 3) {
      return `${sys}/`;
    }
    return sys;
  }

  // If there is a slash, return sys/dia
  return `${sys}/${dia}`;
};

export default function HealthAssessment() {
  const navigate = useNavigate();
  const { saveAssessmentAndPrediction } = useHealthContext();
  const [formData, setFormData] = useState<AssessmentData>(defaultData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showOptionalLabs, setShowOptionalLabs] = useState(false);

  // Dropdown states & refs
  const [showSmokingDropdown, setShowSmokingDropdown] = useState(false);
  const [showExerciseDropdown, setShowExerciseDropdown] = useState(false);
  const [smokingOpenUpward, setSmokingOpenUpward] = useState(false);
  const [exerciseOpenUpward, setExerciseOpenUpward] = useState(false);

  const smokingContainerRef = useRef<HTMLDivElement>(null);
  const exerciseContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click or Escape key, without blocking normal scrolling
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (smokingContainerRef.current && !smokingContainerRef.current.contains(target)) {
        setShowSmokingDropdown(false);
      }
      if (exerciseContainerRef.current && !exerciseContainerRef.current.contains(target)) {
        setShowExerciseDropdown(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSmokingDropdown(false);
        setShowExerciseDropdown(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleSmokingDropdown = () => {
    if (!showSmokingDropdown && smokingContainerRef.current) {
      const rect = smokingContainerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      // Open upward if viewport space below is restricted (<220px)
      setSmokingOpenUpward(spaceBelow < 220 && rect.top > spaceBelow);
    }
    setShowSmokingDropdown(prev => !prev);
    setShowExerciseDropdown(false);
  };

  const toggleExerciseDropdown = () => {
    if (!showExerciseDropdown && exerciseContainerRef.current) {
      const rect = exerciseContainerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      // Open upward if viewport space below is restricted (<260px)
      setExerciseOpenUpward(spaceBelow < 260 && rect.top > spaceBelow);
    }
    setShowExerciseDropdown(prev => !prev);
    setShowSmokingDropdown(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let finalValue = value;

    if (name === 'bloodPressure') {
      const oldValue = formData.bloodPressure;
      finalValue = formatBloodPressure(value, oldValue);
    } else if (name === 'bloodSugar' || name === 'heartRate') {
      finalValue = value.replace(/\D/g, '');
    }

    setFormData(prev => ({ ...prev, [name]: finalValue }));
    
    // Immediate Resting Heart Rate validation
    if (name === 'heartRate') {
      let hrError = '';
      if (!finalValue) {
        hrError = 'Heart rate is required';
      } else {
        const hr = Number(finalValue);
        if (hr < 30) {
          hrError = 'Resting heart rate must be at least 30 bpm.';
        } else if (hr > 220) {
          hrError = 'Resting heart rate cannot exceed 220 bpm.';
        }
      }
      setErrors(prev => ({ ...prev, heartRate: hrError }));
    } else if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSymptomToggle = (symptom: string) => {
    setFormData(prev => {
      const isSelected = prev.symptoms.includes(symptom);
      return {
        ...prev,
        symptoms: isSelected 
          ? prev.symptoms.filter(s => s !== symptom)
          : [...prev.symptoms, symptom]
      };
    });
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Gender validation
    if (!formData.gender) {
      newErrors.gender = 'Please select your gender.';
    }

    // Age validation
    const age = Number(formData.age);
    if (!formData.age) newErrors.age = 'Age is required';
    else if (age < 1 || age > 120) newErrors.age = 'Age must be between 1 and 120';

    // Height validation
    const height = Number(formData.height);
    if (!formData.height) newErrors.height = 'Height is required';
    else if (height <= 0) newErrors.height = 'Height must be greater than 0';

    // Weight validation
    const weight = Number(formData.weight);
    if (!formData.weight) newErrors.weight = 'Weight is required';
    else if (weight <= 0) newErrors.weight = 'Weight must be greater than 0';

    // Blood Pressure validation
    const bpRegex = /^\d{2,3}\/\d{2,3}$/;
    if (!formData.bloodPressure) newErrors.bloodPressure = 'Blood pressure is required';
    else if (!bpRegex.test(formData.bloodPressure)) newErrors.bloodPressure = 'Format must be SYS/DIA (e.g., 120/80)';
    else if (!parseBloodPressureSafe(formData.bloodPressure).valid) {
      newErrors.bloodPressure = 'BP values must be clinically valid (SYS 50-300, DIA 30-200 mmHg)';
    }

    // Blood Sugar validation
    const sugar = Number(formData.bloodSugar);
    const glucoseLabel = formData.glucoseType === 'Random' ? 'Random blood sugar' : 'Fasting blood sugar';
    if (!formData.bloodSugar && formData.bloodSugar !== 0) {
      newErrors.bloodSugar = 'Blood sugar is required';
    } else if (sugar < 20) {
      newErrors.bloodSugar = `${glucoseLabel} must be at least 20 mg/dL.`;
    } else if (sugar > 600) {
      newErrors.bloodSugar = `${glucoseLabel} cannot exceed 600 mg/dL.`;
    }

    // Heart Rate validation
    const hr = Number(formData.heartRate);
    if (!formData.heartRate) {
      newErrors.heartRate = 'Heart rate is required';
    } else if (hr < 30) {
      newErrors.heartRate = 'Resting heart rate must be at least 30 bpm.';
    } else if (hr > 220) {
      newErrors.heartRate = 'Resting heart rate cannot exceed 220 bpm.';
    }

    // Optional laboratory measurement range checks (only when provided)
    const optionalRanges: { key: keyof AssessmentData; label: string; min: number; max: number; unit: string }[] = [
      { key: 'totalCholesterol', label: 'Total Cholesterol', min: 50, max: 600, unit: 'mg/dL' },
      { key: 'hdlCholesterol', label: 'HDL Cholesterol', min: 10, max: 150, unit: 'mg/dL' },
      { key: 'ldlCholesterol', label: 'LDL Cholesterol', min: 20, max: 450, unit: 'mg/dL' },
      { key: 'hba1c', label: 'HbA1c', min: 3.0, max: 20.0, unit: '%' },
      { key: 'serumCreatinine', label: 'Serum Creatinine', min: 0.2, max: 20.0, unit: 'mg/dL' },
      { key: 'egfr', label: 'eGFR', min: 2, max: 160, unit: 'mL/min/1.73m²' },
      { key: 'uacr', label: 'UACR', min: 0, max: 5000, unit: 'mg/g' },
      { key: 'spo2', label: 'SpO2', min: 50, max: 100, unit: '%' },
    ];
    for (const r of optionalRanges) {
      const raw = formData[r.key] as string | number | undefined;
      if (raw !== undefined && raw !== null && String(raw).trim() !== '') {
        const val = Number(raw);
        if (!Number.isFinite(val) || val < r.min || val > r.max) {
          newErrors[String(r.key)] = `${r.label} must be between ${r.min} and ${r.max} ${r.unit}.`;
        }
      }
    }

    if (Object.keys(newErrors).some((k) => optionalRanges.some((r) => String(r.key) === k))) {
      setShowOptionalLabs(true);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage('');
    
    const requestData = {
      ...formData,
      age: Number(formData.age) || 0,
      height: Number(formData.height) || 0,
      weight: Number(formData.weight) || 0,
      bloodSugar: Number(formData.bloodSugar) || 0,
      glucoseType: formData.glucoseType || 'Fasting',
      heartRate: Number(formData.heartRate) || 0,
      totalCholesterol: toOptionalNumber(formData.totalCholesterol),
      hdlCholesterol: toOptionalNumber(formData.hdlCholesterol),
      ldlCholesterol: toOptionalNumber(formData.ldlCholesterol),
      hba1c: toOptionalNumber(formData.hba1c),
      serumCreatinine: toOptionalNumber(formData.serumCreatinine),
      egfr: toOptionalNumber(formData.egfr),
      uacr: toOptionalNumber(formData.uacr),
      spo2: toOptionalNumber(formData.spo2),
    };

    let results: PredictionResults;
    const isLocalhost = typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (isLocalhost) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);
      try {
        const response = await fetch('http://127.0.0.1:8000/predict', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('API server returned an error');
        }

        results = withExtendedPredictions(await response.json(), formData);
      } catch {
        results = generatePrediction(formData);
      } finally {
        clearTimeout(timeoutId);
      }
    } else {
      results = generatePrediction(formData);
    }

    try {
      await saveAssessmentAndPrediction(formData, results);
      setSuccessMessage('Health assessment saved successfully! Navigating to AI risk prediction...');
      setIsSubmitting(false);
      navigate('/prediction');
    } catch (saveError) {
      console.error('Failed to save assessment record:', saveError);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Mental Wellness &amp; Health Assessment</h1>
        <p className="text-slate-600 mt-2">Log your real-time mood, stress, sleep, behavioral signals, and clinical vitals for unified MindTrack AI analysis.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Basic Demographics */}
        <div className="glass-card p-8 rounded-2xl mb-8 relative z-10">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <FileText className="text-teal-500" /> Basic Details
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
              <input type="number" name="age" value={formData.age} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.age ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} />
              <ErrorMsg msg={errors.age} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Gender</label>
              <select 
                name="gender" 
                value={formData.gender} 
                onChange={handleInputChange} 
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.gender ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <ErrorMsg msg={errors.gender} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Height (cm)</label>
              <input type="number" name="height" value={formData.height} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.height ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} />
              <ErrorMsg msg={errors.height} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Weight (kg)</label>
              <input type="number" name="weight" value={formData.weight} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.weight ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} />
              <ErrorMsg msg={errors.weight} />
            </div>

            {/* Live Calculated BMI Display + WHO Classification */}
            {Number(formData.height) > 0 && Number(formData.weight) > 0 && (() => {
              const liveBmi = computeBmi(formData.height, formData.weight);
              const who = classifyBmiWho(liveBmi);
              return (
                <div className="md:col-span-2 p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-900 text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
                  <span>Calculated BMI: <strong>{liveBmi?.toFixed(1)} kg/m²</strong> — {who.category}</span>
                  <span className="text-teal-700 font-medium">{who.source}</span>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Vitals & Lifestyle - Explicitly elevated stacking context so dropdowns overlay Section 3 */}
        <div className={`glass-card p-8 rounded-2xl mb-8 relative transition-all ${showExerciseDropdown || showSmokingDropdown ? 'z-40' : 'z-20'}`}>
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Activity className="text-teal-500" /> Health Metrics & Lifestyle
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Blood Pressure (e.g. 120/80)</label>
              <input type="text" name="bloodPressure" placeholder="120/80" value={formData.bloodPressure} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.bloodPressure ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} />
              <ErrorMsg msg={errors.bloodPressure} />
            </div>
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-sm font-medium text-slate-700">
                  {formData.glucoseType === 'Random' ? 'Random Blood Sugar' : 'Fasting Blood Sugar'} (mg/dL)
                </label>
                <select
                  name="glucoseType"
                  aria-label="Glucose Measurement Type"
                  value={formData.glucoseType || 'Fasting'}
                  onChange={handleInputChange}
                  className="text-xs px-2 py-0.5 rounded-md border border-slate-300 bg-white text-slate-700 font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-none"
                >
                  <option value="Fasting">Fasting</option>
                  <option value="Random">Random</option>
                </select>
              </div>
              <input 
                type="text" 
                inputMode="numeric"
                name="bloodSugar" 
                placeholder="e.g. 95"
                value={formData.bloodSugar} 
                onChange={handleInputChange} 
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.bloodSugar ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} 
              />
              <p className="text-[11px] text-slate-500 mt-1">
                {formData.glucoseType === 'Random'
                  ? 'ADA Random ref: < 140 mg/dL normal; >= 200 mg/dL hyperglycemic threshold.'
                  : 'ADA Fasting ref: 70–99 mg/dL normal; 100–125 impaired; >= 126 diabetic range.'}
              </p>
              <ErrorMsg msg={errors.bloodSugar} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Resting Heart Rate (bpm)</label>
              <input 
                type="text" 
                inputMode="numeric"
                name="heartRate" 
                placeholder="e.g. 72"
                value={formData.heartRate} 
                onChange={handleInputChange} 
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.heartRate ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} 
              />
              <ErrorMsg msg={errors.heartRate} />
            </div>

            {/* Smoking Status Dropdown */}
            <div ref={smokingContainerRef} className="relative">
              <label id="smoking-status-label" className="block text-sm font-medium text-slate-700 mb-1">
                Smoking Status
              </label>
              <button
                type="button"
                id="smoking-status-btn"
                aria-haspopup="listbox"
                aria-expanded={showSmokingDropdown}
                aria-labelledby="smoking-status-label smoking-status-btn"
                onClick={toggleSmokingDropdown}
                className="w-full px-3.5 py-2.5 bg-white border-l-4 border-l-slate-500 border-y border-r border-slate-300 rounded-xl text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer font-medium hover:border-slate-400 shadow-sm transition-all"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900">{formData.smokingStatus}</span>
                  <span className="text-xs text-slate-500 font-normal">
                    {SMOKING_OPTIONS.find(o => o.value === formData.smokingStatus)?.description || 'Select smoking history'}
                  </span>
                </div>
                <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 shrink-0 ml-2 ${showSmokingDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showSmokingDropdown && (
                <div 
                  role="listbox"
                  aria-labelledby="smoking-status-label"
                  className={`absolute z-50 w-full bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 space-y-1.5 max-h-64 overflow-y-auto ${
                    smokingOpenUpward ? 'bottom-full mb-2' : 'top-full mt-2'
                  }`}
                  style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}
                >
                  {SMOKING_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={formData.smokingStatus === opt.value}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, smokingStatus: opt.value }));
                        setShowSmokingDropdown(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        formData.smokingStatus === opt.value
                          ? 'bg-slate-100 text-slate-900 border-l-4 border-l-slate-600'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-slate-900">{opt.label}</span>
                        <span className="text-xs text-slate-500 font-normal mt-0.5">{opt.description}</span>
                      </div>
                      {formData.smokingStatus === opt.value && (
                        <Check size={16} className="text-slate-600 shrink-0 ml-2" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Exercise Frequency Dropdown */}
            <div ref={exerciseContainerRef} className="md:col-span-2 relative">
              <label id="exercise-frequency-label" className="block text-sm font-medium text-slate-700 mb-1">
                Exercise Frequency
              </label>
              <button
                type="button"
                id="exercise-frequency-btn"
                aria-haspopup="listbox"
                aria-expanded={showExerciseDropdown}
                aria-labelledby="exercise-frequency-label exercise-frequency-btn"
                onClick={toggleExerciseDropdown}
                className="w-full px-3.5 py-2.5 bg-white border-l-4 border-l-teal-500 border-y border-r border-slate-300 rounded-xl text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer font-medium hover:border-slate-400 shadow-sm transition-all"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900">{formData.exerciseFrequency}</span>
                  <span className="text-xs text-slate-500 font-normal">
                    {EXERCISE_OPTIONS.find(o => o.value === formData.exerciseFrequency)?.description || 'Select exercise activity level'}
                  </span>
                </div>
                <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 shrink-0 ml-2 ${showExerciseDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showExerciseDropdown && (
                <div 
                  role="listbox"
                  aria-labelledby="exercise-frequency-label"
                  className={`absolute z-50 w-full bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 space-y-1.5 max-h-72 overflow-y-auto ${
                    exerciseOpenUpward ? 'bottom-full mb-2' : 'top-full mt-2'
                  }`}
                  style={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }}
                >
                  {EXERCISE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={formData.exerciseFrequency === opt.value}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, exerciseFrequency: opt.value }));
                        setShowExerciseDropdown(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        formData.exerciseFrequency === opt.value
                          ? 'bg-teal-50 text-teal-800 border-l-4 border-l-teal-600'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-slate-900">{opt.label}</span>
                        <span className="text-xs text-slate-500 font-normal mt-0.5">{opt.description}</span>
                      </div>
                      {formData.exerciseFrequency === opt.value && (
                        <Check size={16} className="text-teal-600 shrink-0 ml-2" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 2B: Real-Time Mental Health, Mood & Behavioral Check-In */}
        <div className="glass-card p-8 rounded-2xl mb-8 relative z-10 border border-teal-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Brain className="text-teal-600" /> Real-Time Mood, Stress &amp; Behavioral Check-In
            </h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              MindTrack Mental Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-6">
            Tracks daily mood, perceived stress, sleep hygiene, social engagement, and behavioral cues in real time alongside your physical vitals.
          </p>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Mood State</label>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, moodState: mood }))}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      (formData.moodState || 'Balanced / Neutral') === mood
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

          <div className="grid md:grid-cols-2 gap-5 mb-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Perceived Stress Level: <span className="font-bold text-teal-700">{formData.stressLevel ?? 4}/10</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={formData.stressLevel ?? 4}
                onChange={(e) => setFormData(prev => ({ ...prev, stressLevel: Number(e.target.value) }))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>1 (Calm)</span>
                <span>5 (Moderate)</span>
                <span>10 (Overwhelmed)</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Focus &amp; Mental Energy</label>
              <select
                name="focusEnergy"
                value={formData.focusEnergy ?? 'Moderate'}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {FOCUS_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sleep Duration (hours / night)</label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={24}
                name="sleepHours"
                placeholder="Ref: 7 - 9 hrs"
                value={formData.sleepHours ?? '7'}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sleep Quality</label>
              <select
                name="sleepQuality"
                value={formData.sleepQuality ?? 'Restful'}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {SLEEP_QUALITY_OPTIONS.map((q) => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Social Engagement</label>
              <select
                name="socialEngagement"
                value={formData.socialEngagement ?? 'Moderate'}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {SOCIAL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Recent Behavioral Triggers / Notes (Optional)</label>
              <input
                type="text"
                name="behavioralTriggers"
                placeholder="e.g. Exam deadlines, workload, screen fatigue"
                value={formData.behavioralTriggers ?? ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Mental &amp; Behavioral Indicators (Optional Multi-Select)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {MENTAL_BEHAVIORAL_INDICATORS.map((indicator) => (
                <label
                  key={indicator}
                  className={`flex items-center p-2.5 border rounded-xl cursor-pointer transition-colors ${
                    formData.symptoms.includes(indicator)
                      ? 'bg-teal-50 border-teal-500'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.symptoms.includes(indicator)}
                    onChange={() => handleSymptomToggle(indicator)}
                    className="w-4 h-4 shrink-0 text-teal-600 focus:ring-teal-500 border-slate-300 rounded"
                  />
                  <span className="ml-2 text-xs font-medium text-slate-700 leading-snug">{indicator}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3: Current Symptoms */}
        <div className="glass-card p-8 rounded-2xl mb-8 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Activity className="text-teal-500" /> Current Symptoms
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
                {formData.symptoms.length} selected
              </span>
              {formData.symptoms.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, symptoms: [] }))}
                  className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Select one or more symptoms you are currently experiencing (optional — leave unchecked if none apply).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {SYMPTOMS_LIST.map((symptom) => (
              <label key={symptom} className={`flex items-center p-3 border rounded-xl cursor-pointer transition-colors ${formData.symptoms.includes(symptom) ? 'bg-teal-50 border-teal-500' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input type="checkbox" checked={formData.symptoms.includes(symptom)} onChange={() => handleSymptomToggle(symptom)} className="w-4 h-4 shrink-0 text-teal-600 focus:ring-teal-500 border-slate-300 rounded" />
                <span className="ml-2.5 text-xs sm:text-sm font-medium text-slate-700 leading-snug">{symptom}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Section 4: Optional Clinical & Laboratory Parameters */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl mb-8 relative z-10 border border-slate-200/80">
          <button
            type="button"
            onClick={() => setShowOptionalLabs((prev) => !prev)}
            className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
          >
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Microscope className="text-teal-500" /> Optional Clinical &amp; Laboratory Parameters
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Leave blank if unavailable—missing values are clearly reported as unmeasured rather than assumed normal.
              </p>
            </div>
            <ChevronDown
              size={20}
              className={`text-slate-500 shrink-0 transition-transform duration-200 ${showOptionalLabs ? 'rotate-180' : ''}`}
            />
          </button>

          {showOptionalLabs && (
            <div className="mt-6 pt-6 border-t border-slate-100 space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total Cholesterol (mg/dL)</label>
                  <input type="number" step="0.1" name="totalCholesterol" placeholder="Ref: < 200" value={formData.totalCholesterol ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">ACC/AHA desirable: &lt; 200 mg/dL</p>
                  <ErrorMsg msg={errors.totalCholesterol} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">HDL Cholesterol (mg/dL)</label>
                  <input type="number" step="0.1" name="hdlCholesterol" placeholder="Ref: >= 40/50" value={formData.hdlCholesterol ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">Optimal: &gt;= 40 (M) / &gt;= 50 (F) mg/dL</p>
                  <ErrorMsg msg={errors.hdlCholesterol} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">LDL Cholesterol (mg/dL)</label>
                  <input type="number" step="0.1" name="ldlCholesterol" placeholder="Ref: < 100" value={formData.ldlCholesterol ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">Optimal: &lt; 100 mg/dL</p>
                  <ErrorMsg msg={errors.ldlCholesterol} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">HbA1c (%)</label>
                  <input type="number" step="0.1" name="hba1c" placeholder="Ref: < 5.7%" value={formData.hba1c ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">ADA: &lt; 5.7% normal; 5.7–6.4 prediabetes</p>
                  <ErrorMsg msg={errors.hba1c} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Serum Creatinine (mg/dL)</label>
                  <input type="number" step="0.01" name="serumCreatinine" placeholder="Ref: 0.6–1.3" value={formData.serumCreatinine ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">Adult ref: 0.6–1.3 mg/dL (KDIGO)</p>
                  <ErrorMsg msg={errors.serumCreatinine} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">eGFR (mL/min/1.73m²)</label>
                  <input type="number" step="1" name="egfr" placeholder="Ref: >= 90" value={formData.egfr ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">KDIGO: &gt;= 90 normal; &lt; 60 reduced</p>
                  <ErrorMsg msg={errors.egfr} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Urine ACR / UACR (mg/g)</label>
                  <input type="number" step="0.1" name="uacr" placeholder="Ref: < 30" value={formData.uacr ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">KDIGO A1 normal: &lt; 30 mg/g</p>
                  <ErrorMsg msg={errors.uacr} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Oxygen Saturation SpO2 (%)</label>
                  <input type="number" step="1" name="spo2" placeholder="Ref: 95–100%" value={formData.spo2 ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                  <p className="text-[11px] text-slate-400 mt-0.5">Normal resting: 95–100% (&lt; 90% urgent)</p>
                  <ErrorMsg msg={errors.spo2} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Family History</label>
                  <input type="text" name="familyHistory" placeholder="e.g. Diabetes, Hypertension, CAD" value={formData.familyHistory ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Previous Medical History</label>
                  <input type="text" name="previousMedicalHistory" placeholder="e.g. Diabetes, CKD, Heart disease" value={formData.previousMedicalHistory ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Medication History</label>
                  <input type="text" name="medicationHistory" placeholder="e.g. Metformin, Amlodipine" value={formData.medicationHistory ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Respiratory / Exposure History</label>
                  <input type="text" name="respiratoryHistory" placeholder="e.g. Asthma, COPD, Dust exposure" value={formData.respiratoryHistory ?? ''} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none" />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.strokeTiaHistory)}
                    onChange={(e) => setFormData((prev) => ({ ...prev, strokeTiaHistory: e.target.checked }))}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded"
                  />
                  Previous Stroke or TIA History
                </label>
                <label className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.atrialFibrillationHistory)}
                    onChange={(e) => setFormData((prev) => ({ ...prev, atrialFibrillationHistory: e.target.checked }))}
                    className="w-4 h-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded"
                  />
                  Atrial Fibrillation (AFib) History
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Success message banner */}
        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="inline-flex items-center px-6 py-3 bg-teal-600 text-white font-medium rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-500/30 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Saving Assessment...
              </>
            ) : (
              <>
                Generate AI Prediction <ArrowRight className="ml-2 w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
