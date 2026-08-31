import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Activity, AlertCircle, ChevronDown, Check } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import type { AssessmentData } from '../context/HealthContext';
import { generatePrediction } from '../utils/mockAIEngine';

const defaultData: AssessmentData = {
  age: '',
  gender: '',
  height: '',
  weight: '',
  bloodPressure: '',
  bloodSugar: '',
  heartRate: '',
  smokingStatus: 'Never',
  exerciseFrequency: 'Weekly',
  symptoms: []
};

const SYMPTOMS_LIST = [
  'Headache', 'Fever', 'Fatigue', 'Nausea', 
  'Shortness of Breath', 'Dizziness', 'Chest Pain', 'Frequent Urination'
];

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
  const { setAssessmentData, setPredictionResults, addPredictionToHistory } = useHealthContext();
  const [formData, setFormData] = useState<AssessmentData>(defaultData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSmokingDropdown, setShowSmokingDropdown] = useState(false);
  const [showExerciseDropdown, setShowExerciseDropdown] = useState(false);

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

    // Blood Sugar validation
    const sugar = Number(formData.bloodSugar);
    if (!formData.bloodSugar && formData.bloodSugar !== 0) {
      newErrors.bloodSugar = 'Blood sugar is required';
    } else if (sugar < 20) {
      newErrors.bloodSugar = 'Fasting blood sugar must be at least 20 mg/dL.';
    } else if (sugar > 600) {
      newErrors.bloodSugar = 'Fasting blood sugar cannot exceed 600 mg/dL.';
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setAssessmentData(formData);
    
    const requestData = {
      ...formData,
      age: Number(formData.age) || 0,
      height: Number(formData.height) || 0,
      weight: Number(formData.weight) || 0,
      bloodSugar: Number(formData.bloodSugar) || 0,
      heartRate: Number(formData.heartRate) || 0,
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error('API server returned an error');
      }

      const results = await response.json();
      setPredictionResults(results);
      addPredictionToHistory(results);
    } catch (error) {
      console.warn("FastAPI prediction failed, falling back to local predictor:", error);
      // Generate fallback prediction
      const results = generatePrediction(formData);
      setPredictionResults(results);
      addPredictionToHistory(results);
    }

    navigate('/prediction');
  };

  const ErrorMsg = ({ msg }: { msg?: string }) => {
    if (!msg) return null;
    return (
      <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
        <AlertCircle size={12} /> {msg}
      </p>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Health Assessment</h1>
        <p className="text-slate-600 mt-2">Complete this form to get a personalized AI health prediction.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Basic Demographics */}
        <div className="glass-card p-8 rounded-2xl mb-8">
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
          </div>
        </div>

        {/* Vitals & Lifestyle */}
        <div className="glass-card p-8 rounded-2xl mb-8">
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Fasting Blood Sugar (mg/dL)</label>
              <input 
                type="text" 
                inputMode="numeric"
                name="bloodSugar" 
                placeholder="e.g. 95"
                value={formData.bloodSugar} 
                onChange={handleInputChange} 
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none ${errors.bloodSugar ? 'border-red-500 bg-red-50' : 'border-slate-300'}`} 
              />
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
            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 mb-1">Smoking Status</label>
              <button
                type="button"
                onClick={() => {
                  setShowSmokingDropdown(!showSmokingDropdown);
                  setShowExerciseDropdown(false);
                }}
                className="w-full px-3 py-2 bg-slate-50/50 border-l-4 border-l-slate-400 border-y border-r border-slate-300 rounded-lg text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer font-medium"
              >
                <span>{formData.smokingStatus}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              {showSmokingDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-150 rounded-xl shadow-xl p-1.5 space-y-1">
                  {['Never', 'Former', 'Current'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, smokingStatus: opt }));
                        setShowSmokingDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${formData.smokingStatus === opt ? 'bg-slate-100 text-slate-800 border-l-4 border-l-slate-500' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <span>{opt}</span>
                      {formData.smokingStatus === opt && <Check size={14} className="text-slate-500" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-2 relative">
              <label className="block text-sm font-medium text-slate-700 mb-1">Exercise Frequency</label>
              <button
                type="button"
                onClick={() => {
                  setShowExerciseDropdown(!showExerciseDropdown);
                  setShowSmokingDropdown(false);
                }}
                className="w-full px-3 py-2 bg-teal-50/10 border-l-4 border-l-teal-500 border-y border-r border-slate-300 rounded-lg text-left text-sm text-slate-800 flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer font-medium"
              >
                <span>{formData.exerciseFrequency}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              {showExerciseDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-150 rounded-xl shadow-xl p-1.5 space-y-1">
                  {['Never', 'Rarely', 'Occasionally', 'Weekly', 'Daily'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, exerciseFrequency: opt }));
                        setShowExerciseDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${formData.exerciseFrequency === opt ? 'bg-teal-50 text-teal-700 border-l-4 border-l-teal-500' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <span>{opt}</span>
                      {formData.exerciseFrequency === opt && <Check size={14} className="text-teal-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Symptoms */}
        <div className="glass-card p-8 rounded-2xl mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Activity className="text-teal-500" /> Current Symptoms
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SYMPTOMS_LIST.map((symptom) => (
              <label key={symptom} className={`flex items-center p-3 border rounded-xl cursor-pointer transition-colors ${formData.symptoms.includes(symptom) ? 'bg-teal-50 border-teal-500' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input type="checkbox" checked={formData.symptoms.includes(symptom)} onChange={() => handleSymptomToggle(symptom)} className="w-4 h-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded" />
                <span className="ml-3 text-sm font-medium text-slate-700">{symptom}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center px-6 py-3 bg-teal-600 text-white font-medium rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-500/30">
            Generate AI Prediction <ArrowRight className="ml-2 w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
