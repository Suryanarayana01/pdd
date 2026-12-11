import { FileDown, Calendar, AlertCircle, CheckCircle, XCircle, ArrowLeft, Activity, Droplet, Heart, Brain, ShieldCheck, Wind, User, AlertTriangle } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import { useAuth } from '../context/AuthContext';
import type { AssessmentData, PredictionResults } from '../context/HealthContext';
import { getAllDiseaseEntries, type DiseaseKey } from '../utils/mockAIEngine';
import { buildVitalInterpretations, computeBmi, evaluateEmergencyRedFlags, evaluateMentalWellness, toOptionalNumber } from '../utils/clinicalEvaluation';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';

const fmtOpt = (val: number | string | undefined | null, unit: string): string => {
  const num = toOptionalNumber(val);
  return num !== null ? `${num} ${unit}` : 'Not Provided';
};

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
    selectAssessmentRecord,
    recordReportExport,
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
    const bmi = computeBmi(assessmentData.height, assessmentData.weight) ?? 0;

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
          const pageHeight = pdf.internal.pageSize.getHeight();
          const imgHeight = (canvas.height * pdfWidth) / canvas.width;
          let heightLeft = imgHeight;
          let position = 0;

          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
          heightLeft -= pageHeight;

          while (heightLeft > 2) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pageHeight;
          }

          // Strict requirement: Filename must be MindTrack_AI_Report.pdf
          pdf.save('MindTrack_AI_Report.pdf');
          void recordReportExport({
            assessmentId: report.id,
            filename: 'MindTrack_AI_Report.pdf',
          });
          
          setStatusMessage('Health Report downloaded successfully: MindTrack_AI_Report.pdf');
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
                    <FileDown size={16} /> Download MindTrack_AI_Report.pdf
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

            {/* Clinical Measurement Interpretations Preview */}
            {(() => {
              const selVitals = selectedReport.predictionResults.vitalInterpretations || buildVitalInterpretations(selectedReport.assessmentData);
              const selEmergency = selectedReport.predictionResults.emergencyEvaluation || evaluateEmergencyRedFlags(selectedReport.assessmentData);
              return (
                <div className="mb-6 space-y-3">
                  {selEmergency.isEmergency && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
                      <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Priority Emergency Warning (Call {selEmergency.emergencyNumber} in India): </strong>
                        {selEmergency.alerts.join('; ')}. {selEmergency.message}
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-slate-800 block">WHO BMI Category</span>
                      <span className="text-teal-700 font-semibold">{selVitals.bmiClassification.category}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-slate-800 block">BP Interpretation (ACC/AHA)</span>
                      <span className="text-teal-700 font-semibold">{selVitals.bloodPressure.category}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-slate-800 block">{selVitals.glucose.glucoseType} Glucose (ADA)</span>
                      <span className="text-teal-700 font-semibold">{selVitals.glucose.category}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-slate-800 block">Resting Heart Rate</span>
                      <span className="text-teal-700 font-semibold">{selVitals.heartRate.category}</span>
                    </div>
                  </div>
                  {(() => {
                    const selMental = selectedReport.predictionResults.mentalWellness || evaluateMentalWellness(selectedReport.assessmentData);
                    return (
                      <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-100 text-xs flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-900">Mental Wellness Index: {selMental.overallWellnessScore}/100</span>
                          <span className="text-slate-600 ml-2">
                            Mood: {selectedReport.assessmentData.moodState || 'Balanced / Neutral'} | Stress: {selectedReport.assessmentData.stressLevel ?? 4}/10 | Sleep: {selectedReport.assessmentData.sleepHours || '7'}h
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded bg-white border border-teal-200 text-teal-800">Stress &amp; Burnout: {selMental.stressBurnout.score}%</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-teal-200 text-teal-800">Anxiety: {selMental.anxietyIndex.score}%</span>
                          <span className="px-2 py-0.5 rounded bg-white border border-teal-200 text-teal-800">Mood Risk: {selMental.moodBalance.score}%</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()}

            {/* Risk Assessment Summary */}
            <div className="mb-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                AI Predictive Risk Summary
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {getAllDiseaseEntries(selectedReport.predictionResults, selectedReport.assessmentData).map((entry) => {
                  const toneStyles: Record<DiseaseKey, { card: string; title: string; badge: string; Icon: typeof Droplet }> = {
                    diabetes: { card: 'border-teal-100 bg-teal-50/40', title: 'text-teal-800', badge: 'text-teal-800 border-teal-200', Icon: Droplet },
                    hypertension: { card: 'border-amber-100 bg-amber-50/40', title: 'text-amber-800', badge: 'text-amber-800 border-amber-200', Icon: Activity },
                    heartDisease: { card: 'border-rose-100 bg-rose-50/40', title: 'text-rose-800', badge: 'text-rose-800 border-rose-200', Icon: Heart },
                    stroke: { card: 'border-indigo-100 bg-indigo-50/40', title: 'text-indigo-800', badge: 'text-indigo-800 border-indigo-200', Icon: Brain },
                    kidneyDisease: { card: 'border-emerald-100 bg-emerald-50/40', title: 'text-emerald-800', badge: 'text-emerald-800 border-emerald-200', Icon: ShieldCheck },
                    respiratory: { card: 'border-sky-100 bg-sky-50/40', title: 'text-sky-800', badge: 'text-sky-800 border-sky-200', Icon: Wind },
                  };
                  const style = toneStyles[entry.key];
                  const Icon = style.Icon;
                  return (
                    <div key={entry.key} className={`p-4 rounded-xl border text-center ${style.card}`}>
                      <div className={`flex items-center justify-center gap-1.5 mb-1 ${style.title}`}>
                        <Icon size={14} />
                        <span className="font-bold text-xs">{entry.title}</span>
                      </div>
                      <p className="text-[10px] font-semibold text-slate-500 mb-1">
                        {entry.prediction.predictionMethod || (entry.prediction.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score')}
                      </p>
                      <p className="text-2xl font-black text-slate-900">{entry.prediction.riskPercentage}%</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-white border ${style.badge}`}>
                        {entry.prediction.riskLevel} Risk
                      </span>
                      <p className="text-[11px] text-slate-500 mt-1 font-medium">
                        {entry.prediction.confidenceScore > 0 ? `Synthetic Test Acc: ${entry.prediction.confidenceScore}%` : 'Non-ML Guideline/Rule Score'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Explainability & Clinical Suggestions */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Influential Factors & Practical Health Guidelines
              </h3>
              <div className="space-y-3">
                {getAllDiseaseEntries(selectedReport.predictionResults, selectedReport.assessmentData).map((entry) => (
                  <div key={entry.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-slate-800">{entry.title} Analysis</p>
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                        {entry.prediction.predictionMethod || (entry.prediction.confidenceScore > 0 ? `Experimental ML (${entry.prediction.confidenceScore}% Acc)` : 'Guideline Estimate')}
                      </span>
                    </div>
                    <p className="text-slate-600 mb-2">{entry.prediction.primaryInsight}</p>
                    {entry.prediction.missingMeasurements && entry.prediction.missingMeasurements.length > 0 && (
                      <p className="text-[11px] text-amber-800 mb-2">
                        <strong>Missing Measurements:</strong> {entry.prediction.missingMeasurements.join(', ')}
                      </p>
                    )}
                    <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-teal-900">
                      <strong>Guideline Recommendation:</strong> {entry.prediction.recommendation || 'Maintain healthy lifestyle habits and monitor your vitals regularly.'}
                    </div>
                  </div>
                ))}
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

      {/* Pure Inline-Styled Hidden Div for Clean Multi-Page html2canvas / jsPDF Generation */}
      {activeReportData && (() => {
        const vitals = activeReportData.predictionResults.vitalInterpretations || buildVitalInterpretations(activeReportData.assessmentData);
        const emergency = activeReportData.predictionResults.emergencyEvaluation || evaluateEmergencyRedFlags(activeReportData.assessmentData);
        const ad = activeReportData.assessmentData;
        const diseaseEntries = getAllDiseaseEntries(activeReportData.predictionResults, ad);
        return (
          <div style={{ position: 'absolute', top: 0, left: 0, opacity: 0, pointerEvents: 'none', zIndex: -50 }}>
            <div ref={hiddenReportRef} style={{ width: '800px', padding: '36px 40px', backgroundColor: '#ffffff', color: '#0f172a', fontFamily: 'Arial, sans-serif' }}>

              {/* 1-2. Header, Assessment Date & Report ID */}
              <div style={{ paddingBottom: '16px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '3px solid #0d9488' }}>
                <div>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#0f172a', letterSpacing: '-0.5px' }}>MindTrack AI</p>
                  <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#0d9488', fontWeight: 'bold' }}>
                    AI Mental Wellness Monitoring &amp; Explainable Predictive Health Care
                  </p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '10px', color: '#64748b' }}>
                    Preventive Screening Report — Non-Diagnostic Decision Support
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: '0', fontSize: '10px', fontWeight: 'bold', color: '#334155' }}>ASSESSMENT DATE</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '12px', fontWeight: 'bold', color: '#0f172a' }}>{activeReportData.dateGenerated}</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '9.5px', color: '#64748b' }}>Report ID: {activeReportData.id}</p>
                </div>
              </div>

              {/* Priority Emergency Warning (if active) */}
              {emergency.isEmergency && (
                <div style={{ marginBottom: '16px', padding: '10px 14px', backgroundColor: '#fef2f2', border: '2px solid #dc2626', borderRadius: '6px' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: '12px', fontWeight: 'bold', color: '#991b1b' }}>
                    PRIORITY EMERGENCY WARNING — CALL {emergency.emergencyNumber} (INDIA) OR VISIT EMERGENCY CARE
                  </p>
                  <p style={{ margin: '0 0 4px 0', fontSize: '10px', color: '#7f1d1d' }}>{emergency.message}</p>
                  <p style={{ margin: '0', fontSize: '10px', fontWeight: 'bold', color: '#991b1b' }}>Triggers: {emergency.alerts.join(' | ')}</p>
                </div>
              )}

              {/* 1, 3, 4. Patient Demographic & BMI Classification */}
              <div style={{ marginBottom: '16px' }}>
                <h2 style={{ fontSize: '12.5px', fontWeight: 'bold', padding: '6px 10px', margin: '0 0 8px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '5px' }}>
                  1. Patient Demographics &amp; Anthropometric Classification
                </h2>
                <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '3px 0', width: '20%', color: '#64748b' }}>Patient Name:</td>
                      <td style={{ padding: '3px 0', width: '30%', fontWeight: 'bold', color: '#0f172a' }}>{user?.name || 'Verified Patient'}</td>
                      <td style={{ padding: '3px 0', width: '20%', color: '#64748b' }}>Email Address:</td>
                      <td style={{ padding: '3px 0', width: '30%', fontWeight: 'bold', color: '#0f172a' }}>{user?.email || 'Not Provided'}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Age / Gender:</td>
                      <td style={{ padding: '3px 0', fontWeight: 'bold', color: '#0f172a' }}>{ad.age} Years / {ad.gender}</td>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Blood Group:</td>
                      <td style={{ padding: '3px 0', fontWeight: 'bold', color: '#0f172a' }}>{user?.bloodGroup || 'Not Provided'}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Height / Weight:</td>
                      <td style={{ padding: '3px 0', fontWeight: 'bold', color: '#0f172a' }}>{ad.height} cm / {ad.weight} kg</td>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Calculated BMI:</td>
                      <td style={{ padding: '3px 0', fontWeight: 'bold', color: '#0d9488' }}>
                        {vitals.bmi !== null ? `${vitals.bmi.toFixed(1)} kg/m²` : 'Not Available'} ({vitals.bmiClassification.category})
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p style={{ margin: '4px 0 0 0', fontSize: '9.5px', color: '#475569' }}>
                  <strong>BMI Note ({vitals.bmiClassification.source}):</strong> {vitals.bmiClassification.note}
                </p>
              </div>

              {/* 5-9. Clinical Measurements & Guideline Interpretations */}
              <div style={{ marginBottom: '16px' }}>
                <h2 style={{ fontSize: '12.5px', fontWeight: 'bold', padding: '6px 10px', margin: '0 0 8px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '5px' }}>
                  2. Vital Signs, Lifestyle &amp; Clinical Interpretations
                </h2>
                <table style={{ width: '100%', fontSize: '10.5px', borderCollapse: 'collapse', marginBottom: '6px' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '3px 0', width: '24%', color: '#64748b' }}>Blood Pressure:</td>
                      <td style={{ padding: '3px 0', width: '26%', fontWeight: 'bold' }}>{ad.bloodPressure} mmHg ({vitals.bloodPressure.category})</td>
                      <td style={{ padding: '3px 0', width: '24%', color: '#64748b' }}>{vitals.glucose.glucoseType} Blood Sugar:</td>
                      <td style={{ padding: '3px 0', width: '26%', fontWeight: 'bold' }}>{ad.bloodSugar} mg/dL ({vitals.glucose.category})</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Resting Heart Rate:</td>
                      <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{ad.heartRate} bpm ({vitals.heartRate.category})</td>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Smoking / Exercise:</td>
                      <td style={{ padding: '3px 0', fontWeight: 'bold' }}>{ad.smokingStatus} / {ad.exerciseFrequency}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '3px 0', color: '#64748b' }}>Reported Symptoms:</td>
                      <td colSpan={3} style={{ padding: '3px 0', fontWeight: 'bold' }}>
                        {ad.symptoms.length > 0 ? ad.symptoms.join(', ') : 'None Reported'}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div style={{ padding: '6px 10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '5px', fontSize: '9.5px', color: '#334155', lineHeight: '1.45' }}>
                  <div><strong>BP Reason ({vitals.bloodPressure.guideline}):</strong> SYS {vitals.bloodPressure.systolicStatus}, DIA {vitals.bloodPressure.diastolicStatus}. {vitals.bloodPressure.reason} {vitals.bloodPressure.repeatAdvice}</div>
                  <div><strong>Glucose Note (ADA):</strong> Ref {vitals.glucose.referenceRange}. HbA1c Status: {vitals.glucose.hba1cCategory}. {vitals.glucose.note}</div>
                  <div><strong>Heart Rate Note:</strong> Ref {vitals.heartRate.referenceRange}. {vitals.heartRate.note}</div>
                </div>
              </div>

              {/* 2B. Real-Time Mental Wellness & Behavioral Assessment */}
              {(() => {
                const mw = activeReportData.predictionResults.mentalWellness || evaluateMentalWellness(ad);
                return (
                  <div style={{ marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '12.5px', fontWeight: 'bold', padding: '6px 10px', margin: '0 0 8px 0', backgroundColor: '#f0fdfa', color: '#0f172a', borderRadius: '5px', borderLeft: '4px solid #0d9488' }}>
                      2B. Real-Time Mental Wellness &amp; Behavioral Summary (Wellness Index: {mw.overallWellnessScore}/100)
                    </h2>
                    <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', marginBottom: '6px' }}>
                      <tbody>
                        <tr>
                          <td style={{ padding: '2.5px 0', width: '25%', color: '#64748b' }}>Current Mood / Focus:</td>
                          <td style={{ padding: '2.5px 0', width: '25%', fontWeight: 'bold' }}>{ad.moodState || 'Balanced / Neutral'} / {ad.focusEnergy ?? 'Moderate'}</td>
                          <td style={{ padding: '2.5px 0', width: '25%', color: '#64748b' }}>Stress / Sleep:</td>
                          <td style={{ padding: '2.5px 0', width: '25%', fontWeight: 'bold' }}>{ad.stressLevel ?? '4'}/10 | {ad.sleepHours || '7'}h ({ad.sleepQuality || 'Restful'})</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '2.5px 0', color: '#64748b' }}>Stress &amp; Burnout / Anxiety:</td>
                          <td style={{ padding: '2.5px 0', fontWeight: 'bold' }}>{mw.stressBurnout.score}% ({mw.stressBurnout.level}) / {mw.anxietyIndex.score}% ({mw.anxietyIndex.level})</td>
                          <td style={{ padding: '2.5px 0', color: '#64748b' }}>Mood Risk / Social:</td>
                          <td style={{ padding: '2.5px 0', fontWeight: 'bold' }}>{mw.moodBalance.score}% ({mw.moodBalance.level}) / {ad.socialEngagement || 'Regular'}</td>
                        </tr>
                      </tbody>
                    </table>
                    {ad.behavioralTriggers && (
                      <p style={{ margin: '0 0 4px 0', fontSize: '9.5px', color: '#334155' }}>
                        <strong>Behavioral Triggers / Notes:</strong> {ad.behavioralTriggers}
                      </p>
                    )}
                    <p style={{ margin: '0', fontSize: '9px', color: '#0f766e' }}>
                      <strong>Sleep &amp; Mental Guidance:</strong> {mw.sleepSummary} {mw.stressBurnout.recommendation} (24/7 Support: Tele-MANAS India 14416).
                    </p>
                  </div>
                );
              })()}

              {/* 10. Optional Laboratory & History Measurements */}
              <div style={{ marginBottom: '16px' }}>
                <h2 style={{ fontSize: '12.5px', fontWeight: 'bold', padding: '6px 10px', margin: '0 0 8px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '5px' }}>
                  3. Additional Laboratory &amp; Clinical History (Missing Values Never Substituted as 0)
                </h2>
                <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ padding: '2.5px 0', width: '25%', color: '#64748b' }}>Total / HDL / LDL Chol:</td>
                      <td style={{ padding: '2.5px 0', width: '25%', fontWeight: 'bold' }}>{fmtOpt(ad.totalCholesterol, 'mg/dL')} / {fmtOpt(ad.hdlCholesterol, 'mg/dL')} / {fmtOpt(ad.ldlCholesterol, 'mg/dL')}</td>
                      <td style={{ padding: '2.5px 0', width: '25%', color: '#64748b' }}>HbA1c / SpO2:</td>
                      <td style={{ padding: '2.5px 0', width: '25%', fontWeight: 'bold' }}>{fmtOpt(ad.hba1c, '%')} / {fmtOpt(ad.spo2, '%')}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '2.5px 0', color: '#64748b' }}>Creatinine / eGFR / UACR:</td>
                      <td style={{ padding: '2.5px 0', fontWeight: 'bold' }}>{fmtOpt(ad.serumCreatinine, 'mg/dL')} / {fmtOpt(ad.egfr, 'mL/min/1.73m²')} / {fmtOpt(ad.uacr, 'mg/g')}</td>
                      <td style={{ padding: '2.5px 0', color: '#64748b' }}>Stroke/TIA / AFib History:</td>
                      <td style={{ padding: '2.5px 0', fontWeight: 'bold' }}>{ad.strokeTiaHistory ? 'Yes' : 'No/Not Reported'} / {ad.atrialFibrillationHistory ? 'Yes' : 'No/Not Reported'}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '2.5px 0', color: '#64748b' }}>Family History:</td>
                      <td style={{ padding: '2.5px 0', fontWeight: 'bold' }}>{ad.familyHistory?.trim() || 'Not Provided'}</td>
                      <td style={{ padding: '2.5px 0', color: '#64748b' }}>Medical / Resp / Meds:</td>
                      <td style={{ padding: '2.5px 0', fontWeight: 'bold' }}>{[ad.previousMedicalHistory, ad.respiratoryHistory, ad.medicationHistory].filter(Boolean).join(' | ') || 'Not Provided'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 11-14. Six Disease Predictions, Methodologies & Validation Separation */}
              <div style={{ marginBottom: '16px' }}>
                <h2 style={{ fontSize: '12.5px', fontWeight: 'bold', padding: '6px 10px', margin: '0 0 10px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '5px' }}>
                  4. Six-Condition Risk Screening &amp; Methodology Separation
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                  {diseaseEntries.map((entry) => (
                    <div key={entry.key} style={{ padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: '#f8fafc' }}>
                      <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#0f172a' }}>{entry.title}</div>
                      <div style={{ fontSize: '9px', color: '#0f766e', fontWeight: 'bold', margin: '2px 0 4px 0' }}>
                        {entry.prediction.predictionMethod || (entry.prediction.confidenceScore > 0 ? 'Experimental ML Model' : 'Rule-Based Screening Score')}
                      </div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a' }}>
                        {entry.prediction.riskPercentage}% <span style={{ fontSize: '10px', color: entry.prediction.riskLevel === 'High' ? '#dc2626' : (entry.prediction.riskLevel === 'Medium' ? '#d97706' : '#16a34a') }}>({entry.prediction.riskLevel})</span>
                      </div>
                      <div style={{ fontSize: '8.5px', color: '#64748b', marginTop: '3px' }}>
                        {entry.prediction.confidenceScore > 0
                          ? `Synthetic Test Acc: ${entry.prediction.confidenceScore}% | AUC ${entry.prediction.validationMetrics?.roc_auc ?? 'N/A'}`
                          : 'Non-ML Rule/Guideline Score (Experimental)'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 15-17. SHAP/Contributing Factors, Missing Data, Limitations & Recommendations */}
              <div style={{ marginBottom: '16px' }}>
                <h2 style={{ fontSize: '12.5px', fontWeight: 'bold', padding: '6px 10px', margin: '0 0 8px 0', backgroundColor: '#f1f5f9', color: '#0f172a', borderRadius: '5px' }}>
                  5. Explainable Factors, Missing Data, Limitations &amp; Preventive Guidance
                </h2>
                {diseaseEntries.map((entry, idx) => (
                  <div key={entry.key} style={{ marginBottom: '7px', padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: '5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                      <strong style={{ fontSize: '10.5px', color: '#0f766e' }}>{idx + 1}. {entry.shortTitle} ({entry.prediction.riskPercentage}% — {entry.prediction.riskLevel})</strong>
                      <span style={{ fontSize: '9px', color: '#64748b' }}>{entry.prediction.predictionMethod || 'Screening'}</span>
                    </div>
                    <p style={{ fontSize: '9.5px', margin: '0 0 3px 0', color: '#334155' }}>{entry.prediction.primaryInsight}</p>
                    <p style={{ fontSize: '9px', margin: '0 0 3px 0', color: '#475569' }}>
                      <strong>Factors: </strong>
                      {entry.prediction.contributingFactors.map(f => `${f.name} (${f.weight > 0 ? '+' : ''}${f.weight} pts)`).join(' | ')}
                    </p>
                    {entry.prediction.missingMeasurements && entry.prediction.missingMeasurements.length > 0 && (
                      <p style={{ fontSize: '8.5px', margin: '0 0 3px 0', color: '#b45309' }}>
                        <strong>Missing Measurements:</strong> {entry.prediction.missingMeasurements.join(', ')}
                      </p>
                    )}
                    {entry.prediction.clinicalLimitations && (
                      <p style={{ fontSize: '8.5px', margin: '0 0 3px 0', color: '#64748b' }}>
                        <strong>Limitation:</strong> {entry.prediction.clinicalLimitations}
                      </p>
                    )}
                    <div style={{ padding: '4px 7px', backgroundColor: '#f0fdfa', borderRadius: '4px', fontSize: '9.5px', color: '#134e4a' }}>
                      <strong>Preventive Guidance:</strong> {entry.prediction.recommendation || 'Maintain regular clinical follow-up and healthy daily habits.'}
                    </div>
                  </div>
                ))}
              </div>

              {/* 18-19. Limitations Disclaimer & Clinical References */}
              <div style={{ paddingTop: '10px', borderTop: '2px solid #e2e8f0', fontSize: '9px', color: '#475569', lineHeight: '1.45' }}>
                <p style={{ margin: '0 0 4px 0', color: '#0f172a' }}>
                  <strong>Medical Limitations &amp; Disclaimer:</strong> MindTrack AI provides experimental educational mental wellness and clinical risk screening, not medical diagnoses, psychiatric diagnoses, treatment prescriptions, or instructions to change prescribed medication. Machine learning models were trained on a synthetic 1,500-row dataset and are not externally validated on real patient cohorts. Consult a qualified clinician for evaluation. For medical emergencies in India call <strong>112</strong>; for mental health crisis support call <strong>Tele-MANAS 14416</strong>.
                </p>
                <p style={{ margin: '0', color: '#64748b' }}>
                  <strong>Clinical References:</strong> WHO BMI Classification (https://www.who.int/) | ACC/AHA High Blood Pressure Guideline (https://www.heart.org/) | ADA Standards of Care in Diabetes (https://diabetesjournals.org/) | KDIGO CKD Evaluation (https://kdigo.org/) | GOLD COPD Strategy (https://goldcopd.org/) | MedlinePlus Health Topics (https://medlineplus.gov/)
                </p>
              </div>

            </div>
          </div>
        );
      })()}
    </div>
  );
}
