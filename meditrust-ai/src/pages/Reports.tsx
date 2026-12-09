import { FileDown, Calendar, AlertCircle, CheckCircle, XCircle, ArrowLeft, Activity, Droplet, Heart, User } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import { useAuth } from '../context/AuthContext';
import type { AssessmentData, PredictionResults } from '../context/HealthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';

interface FullReportData {
  id: string;
  dateGenerated: string;
  assessmentData: AssessmentData;
  predictionResults: PredictionResults;
  bmi: number;
}

export default function Reports() {
  const { user } = useAuth();
  const { 
    assessmentRecords, 
    activeRecord, 
    assessmentData, 
    predictionResults,
    selectAssessmentRecord 
  } = useHealthContext();

  const [isGenerating, setIsGenerating] = useState(false);
  const hiddenReportRef = useRef<HTMLDivElement>(null);
  const [activeReportData, setActiveReportData] = useState<FullReportData | null>(null);
  
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | ''>('');

  // Build report items list from records or current active state
  const reportItems: FullReportData[] = [];

  if (assessmentRecords && assessmentRecords.length > 0) {
    assessmentRecords.forEach(rec => {
      reportItems.push({
        id: rec.id,
        dateGenerated: rec.dateFormatted || rec.predictionResults.dateGenerated || 'Recent',
        assessmentData: rec.assessmentData,
        predictionResults: rec.predictionResults,
        bmi: rec.bmi
      });
    });
  } else if (assessmentData && predictionResults) {
    const height = Number(assessmentData.height) || 170;
    const weight = Number(assessmentData.weight) || 70;
    const bmi = height > 0 ? Number((weight / Math.pow(height / 100, 2)).toFixed(1)) : 22.0;

    reportItems.push({
      id: 'current_assessment',
      dateGenerated: predictionResults.dateGenerated || new Date().toLocaleDateString('en-US'),
      assessmentData,
      predictionResults,
      bmi
    });
  }

  // Selected report for on-screen inspection
  const selectedReport: FullReportData | null = reportItems.length > 0
    ? (activeRecord 
        ? reportItems.find(r => r.id === activeRecord.id) || reportItems[0]
        : reportItems[0])
    : null;

  const generatePDF = async (report: FullReportData) => {
    setActiveReportData(report);
    setIsGenerating(true);
    setStatusMessage('');
    setStatusType('');
    
    // Allow React state to render the hidden print div
    setTimeout(async () => {
      try {
        if (hiddenReportRef.current) {
          const canvas = await html2canvas(hiddenReportRef.current, { 
            scale: 2, 
            useCORS: true, 
            logging: false,
            backgroundColor: '#ffffff',
            onclone: (clonedDoc) => {
              // Strip stylesheets to eliminate html2canvas crashes on modern CSS variables
              const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
              styles.forEach(s => s.remove());
            }
          });
          const imgData = canvas.toDataURL('image/png');
          
          const pdf = new jsPDF('p', 'mm', 'a4');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
          // Strict requirement: Filename must be MediTrust_AI_Report.pdf
          pdf.save('MediTrust_AI_Report.pdf');
          
          setStatusMessage('Health Report downloaded successfully: MediTrust_AI_Report.pdf');
          setStatusType('success');
        } else {
          throw new Error('Report template reference is unavailable');
        }
      } catch (error) {
        console.error("Failed to generate PDF:", error);
        setStatusMessage('PDF generation failed. Please try again.');
        setStatusType('error');
      } finally {
        setIsGenerating(false);
        setActiveReportData(null);
      }
    }, 700);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
      
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Health Reports & PDF Export
          </h1>
          <p className="text-slate-600 mt-1 text-sm">
            Review detailed predictive health summaries and download verified reports.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link 
            to="/dashboard" 
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-colors"
          >
            <ArrowLeft size={14} /> Dashboard
          </Link>
          <Link 
            to="/assessment" 
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            <Activity size={14} /> New Assessment
          </Link>
        </div>
      </div>

      {/* Status Feedback Toast */}
      {statusMessage && (
        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${statusType === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
          {statusType === 'success' ? <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" /> : <XCircle size={18} className="text-rose-600 flex-shrink-0" />}
          <span className="font-semibold text-xs">{statusMessage}</span>
        </div>
      )}

      {reportItems.length > 0 && selectedReport ? (
        <div className="space-y-8">
          
          {/* Active Report Preview Card */}
          <div className="glass-card p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200/90 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-teal-600 uppercase tracking-wider block mb-1">
                  Selected Assessment Report
                </span>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Calendar size={18} className="text-slate-500" />
                  {selectedReport.dateGenerated}
                </h2>
                {user && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <User size={13} className="text-teal-600" />
                    Patient: <strong className="text-slate-700">{user.name}</strong> ({user.email})
                  </p>
                )}
              </div>
              <button 
                onClick={() => generatePDF(selectedReport)}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-600/20 disabled:opacity-50 cursor-pointer self-start sm:self-auto"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <FileDown size={16} /> Download MediTrust_AI_Report.pdf
                  </>
                )}
              </button>
            </div>

            {/* Assessment Details Grid */}
            <div className="my-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Patient Clinical Assessment Details
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Age & Gender</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.age} yrs, {selectedReport.assessmentData.gender}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Height & Weight</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.height} cm, {selectedReport.assessmentData.weight} kg</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Calculated BMI</span>
                  <span className="font-bold text-teal-700">{selectedReport.bmi} kg/m²</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Blood Pressure</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.bloodPressure} mmHg</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Fasting Blood Sugar</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.bloodSugar} mg/dL</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Resting Heart Rate</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.heartRate} bpm</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Smoking Status</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.smokingStatus}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Exercise Frequency</span>
                  <span className="font-bold text-slate-800">{selectedReport.assessmentData.exerciseFrequency}</span>
                </div>
              </div>
              {selectedReport.assessmentData.symptoms.length > 0 && (
                <div className="mt-2.5 text-xs text-slate-600 px-1">
                  <strong>Reported Somatic Symptoms:</strong> {selectedReport.assessmentData.symptoms.join(', ')}
                </div>
              )}
            </div>

            {/* Risk Assessment Summary */}
            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                AI Predictive Risk Summary
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-teal-100 bg-teal-50/40 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-teal-800 mb-1">
                    <Droplet size={14} />
                    <span className="font-bold text-xs">Diabetes Risk</span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">{selectedReport.predictionResults.diabetes.riskPercentage}%</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-white text-teal-800 border border-teal-200">
                    {selectedReport.predictionResults.diabetes.riskLevel} Risk
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">Confidence: {selectedReport.predictionResults.diabetes.confidenceScore}%</p>
                </div>

                <div className="p-4 rounded-xl border border-amber-100 bg-amber-50/40 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-amber-800 mb-1">
                    <Activity size={14} />
                    <span className="font-bold text-xs">Hypertension Risk</span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">{selectedReport.predictionResults.hypertension.riskPercentage}%</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-white text-amber-800 border border-amber-200">
                    {selectedReport.predictionResults.hypertension.riskLevel} Risk
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">Confidence: {selectedReport.predictionResults.hypertension.confidenceScore}%</p>
                </div>

                <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/40 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-rose-800 mb-1">
                    <Heart size={14} />
                    <span className="font-bold text-xs">Heart Disease Risk</span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">{selectedReport.predictionResults.heartDisease.riskPercentage}%</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-white text-rose-800 border border-rose-200">
                    {selectedReport.predictionResults.heartDisease.riskLevel} Risk
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">Confidence: {selectedReport.predictionResults.heartDisease.confidenceScore}%</p>
                </div>
              </div>
            </div>

            {/* Explainability & Clinical Suggestions */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Influential Factors & Practical Health Guidelines
              </h3>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-bold text-slate-800">Metabolic & Diabetes Analysis</p>
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                      {selectedReport.predictionResults.diabetes.confidenceScore}% Confidence
                    </span>
                  </div>
                  <p className="text-slate-600 mb-2">{selectedReport.predictionResults.diabetes.primaryInsight}</p>
                  <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-teal-900">
                    <strong>Guideline Recommendation:</strong> {selectedReport.predictionResults.diabetes.recommendation || 'Maintain a balanced diet, monitor glucose levels, and engage in daily physical activity.'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-bold text-slate-800">Arterial & Hypertension Analysis</p>
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                      {selectedReport.predictionResults.hypertension.confidenceScore}% Confidence
                    </span>
                  </div>
                  <p className="text-slate-600 mb-2">{selectedReport.predictionResults.hypertension.primaryInsight}</p>
                  <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-teal-900">
                    <strong>Guideline Recommendation:</strong> {selectedReport.predictionResults.hypertension.recommendation || 'Reduce dietary sodium, track blood pressure weekly, and manage stress.'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-bold text-slate-800">Cardiovascular & Heart Analysis</p>
                    <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                      {selectedReport.predictionResults.heartDisease.confidenceScore}% Confidence
                    </span>
                  </div>
                  <p className="text-slate-600 mb-2">{selectedReport.predictionResults.heartDisease.primaryInsight}</p>
                  <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-teal-900">
                    <strong>Guideline Recommendation:</strong> {selectedReport.predictionResults.heartDisease.recommendation || 'Schedule regular cardiac checkups, avoid nicotine exposure, and maintain a heart-healthy diet.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Educational Disclaimer */}
            <div className="mt-8 pt-4 border-t border-slate-100 text-[11px] text-slate-500 text-center leading-relaxed">
              ⚠️ <strong>Academic Educational Disclaimer:</strong> This health analysis report is an educational risk assessment prototype. It does not constitute formal medical diagnosis, clinical consultation, or prescription. Please consult a qualified medical professional for diagnosis and clinical treatment.
            </div>
          </div>

          {/* Historical Reports Archive Table */}
          {reportItems.length > 1 && (
            <div className="glass-card rounded-2xl overflow-hidden border border-slate-200 p-6 bg-white">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar size={18} className="text-teal-600" />
                Previous Assessment Reports History ({reportItems.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Date Generated</th>
                      <th className="py-3 px-4">BMI</th>
                      <th className="py-3 px-4">Diabetes</th>
                      <th className="py-3 px-4">Hypertension</th>
                      <th className="py-3 px-4">Heart Disease</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-800">
                          {item.dateGenerated}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-700">
                          {item.bmi} kg/m²
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-700">
                            {item.predictionResults.diabetes.riskPercentage}% ({item.predictionResults.diabetes.riskLevel})
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-700">
                            {item.predictionResults.hypertension.riskPercentage}% ({item.predictionResults.hypertension.riskLevel})
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-700">
                            {item.predictionResults.heartDisease.riskPercentage}% ({item.predictionResults.heartDisease.riskLevel})
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => {
                                const found = assessmentRecords.find(r => r.id === item.id);
                                if (found) selectAssessmentRecord(found);
                              }}
                              className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                            >
                              Inspect
                            </button>
                            <button
                              onClick={() => generatePDF(item)}
                              disabled={isGenerating}
                              className="px-2.5 py-1 bg-teal-50 border border-teal-200 text-teal-800 hover:bg-teal-100 rounded-lg font-bold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1"
                            >
                              <FileDown size={12} /> PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      ) : (
        /* Empty State */
        <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center border border-slate-200 bg-white">
          <AlertCircle className="w-12 h-12 text-slate-300 mb-3" />
          <h2 className="text-lg font-bold text-slate-900">No Assessment Reports Available</h2>
          <p className="text-slate-500 mt-1 mb-6 text-xs max-w-sm">
            You have not completed any health assessments yet. Complete an assessment to generate your predictive health report and download it as PDF.
          </p>
          <Link to="/assessment" className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-sm">
            Start Health Assessment
          </Link>
        </div>
      )}

      {/* Pure Inline-Styled Hidden Div for Clean html2canvas / jsPDF Generation */}
      {activeReportData && (
        <div style={{ position: 'absolute', top: 0, left: 0, opacity: 0, pointerEvents: 'none', zIndex: -50 }}>
          <div ref={hiddenReportRef} style={{ width: '800px', padding: '44px', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Arial, sans-serif' }}>
            
            {/* Header */}
            <div style={{ paddingBottom: '20px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '3px solid #0d9488' }}>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: 'bold', margin: '0', color: '#0f172a', letterSpacing: '-0.5px' }}>MediTrust AI</h1>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#0d9488', fontWeight: 'bold' }}>
                  Explainable Artificial Intelligence for Predictive Health Care
                </p>
                <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: '#64748b' }}>
                  Clinical Risk Assessment & Transparent Multi-Target Decision Support
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: '0', fontSize: '11px', fontWeight: 'bold', color: '#334155' }}>ASSESSMENT DATE</p>
                <p style={{ margin: '2px 0 0 0', fontSize: '13px', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.dateGenerated}</p>
                <p style={{ margin: '2px 0 0 0', fontSize: '10px', color: '#64748b' }}>Report ID: {activeReportData.id}</p>
              </div>
            </div>

            {/* Patient Information */}
            <div style={{ marginBottom: '22px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: 'bold', padding: '8px 12px', margin: '0 0 10px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '6px' }}>
                Patient Demographic & Identification Details
              </h2>
              <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '4px 0', width: '22%', color: '#64748b' }}>Patient Name:</td>
                    <td style={{ padding: '4px 0', width: '28%', fontWeight: 'bold', color: '#0f172a' }}>{user?.name || 'Verified Patient'}</td>
                    <td style={{ padding: '4px 0', width: '22%', color: '#64748b' }}>Email Address:</td>
                    <td style={{ padding: '4px 0', width: '28%', fontWeight: 'bold', color: '#0f172a' }}>{user?.email || 'patient@meditrust.ai'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Age / Gender:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.age} Years / {activeReportData.assessmentData.gender}</td>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Blood Group:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>{user?.bloodGroup || 'O+'}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Height / Weight:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.height} cm / {activeReportData.assessmentData.weight} kg</td>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Calculated BMI:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0d9488' }}>{activeReportData.bmi} kg/m²</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Assessment Clinical Measurements */}
            <div style={{ marginBottom: '22px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: 'bold', padding: '8px 12px', margin: '0 0 10px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '6px' }}>
                Clinical Measurements & Lifestyle Factors
              </h2>
              <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '4px 0', width: '25%', color: '#64748b' }}>Blood Pressure:</td>
                    <td style={{ padding: '4px 0', width: '25%', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.bloodPressure} mmHg</td>
                    <td style={{ padding: '4px 0', width: '25%', color: '#64748b' }}>Fasting Blood Sugar:</td>
                    <td style={{ padding: '4px 0', width: '25%', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.bloodSugar} mg/dL</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Resting Heart Rate:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.heartRate} bpm</td>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Smoking Status:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.smokingStatus}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Exercise Frequency:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.assessmentData.exerciseFrequency}</td>
                    <td style={{ padding: '4px 0', color: '#64748b' }}>Reported Symptoms:</td>
                    <td style={{ padding: '4px 0', fontWeight: 'bold', color: '#0f172a' }}>
                      {activeReportData.assessmentData.symptoms.length > 0 ? activeReportData.assessmentData.symptoms.join(', ') : 'None Reported'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* AI Risk Assessment Predictions */}
            <div style={{ marginBottom: '22px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: 'bold', padding: '8px 12px', margin: '0 0 12px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '6px' }}>
                AI Risk Assessment Predictions & Model Confidence
              </h2>
              <div style={{ display: 'flex', gap: '14px' }}>
                <div style={{ flex: 1, padding: '14px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center', backgroundColor: '#f8fafc' }}>
                  <h3 style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#0d9488' }}>Diabetes Risk</h3>
                  <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 2px 0', color: '#0f172a' }}>{activeReportData.predictionResults.diabetes.riskPercentage}%</p>
                  <p style={{ fontSize: '11px', fontWeight: 'bold', margin: '0 0 4px 0', color: activeReportData.predictionResults.diabetes.riskLevel === 'High' ? '#dc2626' : (activeReportData.predictionResults.diabetes.riskLevel === 'Medium' ? '#d97706' : '#16a34a') }}>
                    {activeReportData.predictionResults.diabetes.riskLevel} Risk Category
                  </p>
                  <p style={{ fontSize: '10px', color: '#64748b', margin: '0' }}>Model Confidence: {activeReportData.predictionResults.diabetes.confidenceScore}%</p>
                </div>
                <div style={{ flex: 1, padding: '14px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center', backgroundColor: '#f8fafc' }}>
                  <h3 style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#d97706' }}>Hypertension Risk</h3>
                  <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 2px 0', color: '#0f172a' }}>{activeReportData.predictionResults.hypertension.riskPercentage}%</p>
                  <p style={{ fontSize: '11px', fontWeight: 'bold', margin: '0 0 4px 0', color: activeReportData.predictionResults.hypertension.riskLevel === 'High' ? '#dc2626' : (activeReportData.predictionResults.hypertension.riskLevel === 'Medium' ? '#d97706' : '#16a34a') }}>
                    {activeReportData.predictionResults.hypertension.riskLevel} Risk Category
                  </p>
                  <p style={{ fontSize: '10px', color: '#64748b', margin: '0' }}>Model Confidence: {activeReportData.predictionResults.hypertension.confidenceScore}%</p>
                </div>
                <div style={{ flex: 1, padding: '14px', border: '1px solid #e2e8f0', borderRadius: '8px', textAlign: 'center', backgroundColor: '#f8fafc' }}>
                  <h3 style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#dc2626' }}>Heart Disease Risk</h3>
                  <p style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 2px 0', color: '#0f172a' }}>{activeReportData.predictionResults.heartDisease.riskPercentage}%</p>
                  <p style={{ fontSize: '11px', fontWeight: 'bold', margin: '0 0 4px 0', color: activeReportData.predictionResults.heartDisease.riskLevel === 'High' ? '#dc2626' : (activeReportData.predictionResults.heartDisease.riskLevel === 'Medium' ? '#d97706' : '#16a34a') }}>
                    {activeReportData.predictionResults.heartDisease.riskLevel} Risk Category
                  </p>
                  <p style={{ fontSize: '10px', color: '#64748b', margin: '0' }}>Model Confidence: {activeReportData.predictionResults.heartDisease.confidenceScore}%</p>
                </div>
              </div>
            </div>

            {/* Explainable AI Factors & Recommendations */}
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: 'bold', padding: '8px 12px', margin: '0 0 10px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '6px' }}>
                Explainable AI Contributing Factors & Clinical Guidelines
              </h2>
              
              {/* Diabetes */}
              <div style={{ marginBottom: '10px', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <strong style={{ fontSize: '12px', color: '#0f766e' }}>1. Diabetes Analysis & Factors:</strong>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Score: {activeReportData.predictionResults.diabetes.riskPercentage}%</span>
                </div>
                <p style={{ fontSize: '11px', margin: '0 0 4px 0', color: '#334155' }}>{activeReportData.predictionResults.diabetes.primaryInsight}</p>
                <div style={{ fontSize: '10px', color: '#475569', marginBottom: '4px' }}>
                  <strong>Key Factors: </strong>
                  {activeReportData.predictionResults.diabetes.contributingFactors.map(f => `${f.name} (${f.weight > 0 ? '+' : ''}${f.weight} pts)`).join('  |  ')}
                </div>
                <div style={{ padding: '6px 8px', backgroundColor: '#f0fdfa', borderRadius: '4px', fontSize: '10.5px', color: '#134e4a' }}>
                  <strong>Recommendation:</strong> {activeReportData.predictionResults.diabetes.recommendation || 'Monitor fasting blood sugar weekly, limit refined sugars, and target 30 minutes of daily aerobic exercise.'}
                </div>
              </div>

              {/* Hypertension */}
              <div style={{ marginBottom: '10px', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <strong style={{ fontSize: '12px', color: '#b45309' }}>2. Hypertension Analysis & Factors:</strong>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Score: {activeReportData.predictionResults.hypertension.riskPercentage}%</span>
                </div>
                <p style={{ fontSize: '11px', margin: '0 0 4px 0', color: '#334155' }}>{activeReportData.predictionResults.hypertension.primaryInsight}</p>
                <div style={{ fontSize: '10px', color: '#475569', marginBottom: '4px' }}>
                  <strong>Key Factors: </strong>
                  {activeReportData.predictionResults.hypertension.contributingFactors.map(f => `${f.name} (${f.weight > 0 ? '+' : ''}${f.weight} pts)`).join('  |  ')}
                </div>
                <div style={{ padding: '6px 8px', backgroundColor: '#fffbeb', borderRadius: '4px', fontSize: '10.5px', color: '#92400e' }}>
                  <strong>Recommendation:</strong> {activeReportData.predictionResults.hypertension.recommendation || 'Reduce dietary sodium (<2,000 mg/day), monitor blood pressure twice weekly, and practice stress-reduction routines.'}
                </div>
              </div>

              {/* Heart Disease */}
              <div style={{ marginBottom: '10px', padding: '10px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <strong style={{ fontSize: '12px', color: '#b91c1c' }}>3. Heart Disease Analysis & Factors:</strong>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>Score: {activeReportData.predictionResults.heartDisease.riskPercentage}%</span>
                </div>
                <p style={{ fontSize: '11px', margin: '0 0 4px 0', color: '#334155' }}>{activeReportData.predictionResults.heartDisease.primaryInsight}</p>
                <div style={{ fontSize: '10px', color: '#475569', marginBottom: '4px' }}>
                  <strong>Key Factors: </strong>
                  {activeReportData.predictionResults.heartDisease.contributingFactors.map(f => `${f.name} (${f.weight > 0 ? '+' : ''}${f.weight} pts)`).join('  |  ')}
                </div>
                <div style={{ padding: '6px 8px', backgroundColor: '#fef2f2', borderRadius: '4px', fontSize: '10.5px', color: '#991b1b' }}>
                  <strong>Recommendation:</strong> {activeReportData.predictionResults.heartDisease.recommendation || 'Schedule a clinical ECG and lipid profile checkup, avoid tobacco, and consult a healthcare professional.'}
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{ marginTop: '24px', paddingTop: '12px', borderTop: '1px solid #e2e8f0', textAlign: 'center', fontSize: '10px', color: '#64748b', lineHeight: '1.4' }}>
              <p style={{ margin: '0' }}>⚠️ <strong>Academic Educational Disclaimer:</strong> This predictive health report is generated for academic demonstration and clinical decision-support research.</p>
              <p style={{ margin: '2px 0 0 0' }}>It does not constitute formal medical diagnoses, clinical advice, or prescriptions. Always consult a certified healthcare professional for medical consultation.</p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
