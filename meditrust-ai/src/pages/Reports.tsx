import { FileDown, Calendar, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import type { PredictionResults } from '../context/HealthContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function Reports() {
  const { predictionHistory, assessmentData } = useHealthContext();
  const [isGenerating, setIsGenerating] = useState(false);
  const hiddenReportRef = useRef<HTMLDivElement>(null);
  const [activeReportData, setActiveReportData] = useState<PredictionResults | null>(null);
  
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | ''>('');

  const generatePDF = async (report: PredictionResults) => {
    setActiveReportData(report);
    setIsGenerating(true);
    setStatusMessage('');
    setStatusType('');
    
    // Give state time to render the hidden div
    setTimeout(async () => {
      try {
        if (hiddenReportRef.current) {
          const canvas = await html2canvas(hiddenReportRef.current, { 
            scale: 2, 
            useCORS: true, 
            logging: false,
            backgroundColor: '#ffffff',
            onclone: (clonedDoc) => {
              // Remove all stylesheets to prevent html2canvas from parsing Tailwind's oklch variables
              const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
              styles.forEach(s => s.remove());
            }
          });
          const imgData = canvas.toDataURL('image/png');
          
          const pdf = new jsPDF('p', 'mm', 'a4');
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
          
          pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
          pdf.save(`MediTrust_AI_Report.pdf`);
          
          setStatusMessage('Report downloaded successfully.');
          setStatusType('success');
        } else {
          throw new Error('Ref is null');
        }
      } catch (error) {
        console.error("Failed to generate PDF", error);
        setStatusMessage('PDF generation failed. Please try again.');
        setStatusType('error');
      } finally {
        setIsGenerating(false);
        setActiveReportData(null);
      }
    }, 800);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Health Reports</h1>
          <p className="text-slate-600 mt-2">Download and view your historical AI predictions and health metrics.</p>
        </div>
        <Link to="/assessment" className="bg-teal-50 text-teal-700 px-4 py-2 rounded-lg font-medium hover:bg-teal-100 transition-colors">
          New Assessment
        </Link>
      </div>

      {statusMessage && (
        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${statusType === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {statusType === 'success' ? <CheckCircle size={20} className="text-green-600" /> : <XCircle size={20} className="text-red-600" />}
          <span className="font-medium">{statusMessage}</span>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        {predictionHistory.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-4 px-6 font-semibold text-slate-600">Report Name</th>
                <th className="py-4 px-6 font-semibold text-slate-600">Date Generated</th>
                <th className="py-4 px-6 font-semibold text-slate-600">Format</th>
                <th className="py-4 px-6 font-semibold text-slate-600 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {predictionHistory.map((report, idx) => (
                <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900">AI Health Prediction Analysis</td>
                  <td className="py-4 px-6 text-slate-600 flex items-center gap-2"><Calendar size={16}/> {report.dateGenerated}</td>
                  <td className="py-4 px-6 text-slate-600">
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded">PDF</span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button 
                      onClick={() => generatePDF(report)}
                      disabled={isGenerating}
                      className="text-teal-600 hover:text-teal-800 p-2 rounded-lg hover:bg-teal-50 transition-colors disabled:opacity-50"
                    >
                      <FileDown size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center flex flex-col items-center">
            <AlertCircle className="w-12 h-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-900">No reports available</h3>
            <p className="text-slate-500 mt-2 mb-6">Complete your first health assessment to generate a report.</p>
            <Link to="/assessment" className="bg-teal-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-teal-700 transition-colors">
              Start Assessment
            </Link>
          </div>
        )}
      </div>

      {/* Hidden Div for PDF Generation */}
      {activeReportData && (
        <div style={{ position: 'absolute', top: 0, left: 0, opacity: 0, pointerEvents: 'none', zIndex: -50 }}>
          <div ref={hiddenReportRef} className="w-[800px] p-12 font-sans" style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
            <div className="pb-6 mb-8 flex justify-between items-end" style={{ borderBottom: '2px solid #0d9488' }}>
              <div>
                <h1 className="text-3xl font-bold tracking-tight" style={{ color: '#0f172a' }}>MediTrust AI</h1>
                <p className="mt-1" style={{ color: '#64748b' }}>Predictive Health Analysis Report</p>
              </div>
              <div className="text-right">
                <p className="font-bold" style={{ color: '#334155' }}>Date Generated</p>
                <p style={{ color: '#64748b' }}>{activeReportData.dateGenerated}</p>
              </div>
            </div>

            {assessmentData && (
              <div className="mb-8">
                <h2 className="text-xl font-bold p-3 rounded mb-4" style={{ backgroundColor: '#f1f5f9', color: '#0f172a' }}>Patient Assessment Details</h2>
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Age:</span> {assessmentData.age}</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Gender:</span> {assessmentData.gender}</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Height:</span> {assessmentData.height} cm</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Weight:</span> {assessmentData.weight} kg</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Blood Pressure:</span> {assessmentData.bloodPressure}</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Blood Sugar:</span> {assessmentData.bloodSugar} mg/dL</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Heart Rate:</span> {assessmentData.heartRate} bpm</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Smoking:</span> {assessmentData.smokingStatus}</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Exercise:</span> {assessmentData.exerciseFrequency}</div>
                  <div><span className="font-semibold" style={{ color: '#475569' }}>Symptoms:</span> {assessmentData.symptoms.length > 0 ? assessmentData.symptoms.join(', ') : 'None reported'}</div>
                </div>
              </div>
            )}

            <h2 className="text-xl font-bold p-3 rounded mb-6" style={{ backgroundColor: '#f1f5f9', color: '#0f172a' }}>Risk Assessment Summary</h2>
            
            <div className="grid grid-cols-3 gap-6 mb-10">
              <div className="p-5 rounded-xl text-center" style={{ border: '1px solid #e2e8f0' }}>
                <h3 className="font-bold mb-2" style={{ color: '#334155' }}>Diabetes Risk</h3>
                <p className="text-4xl font-extrabold mb-1" style={{ color: '#0f172a' }}>{activeReportData.diabetes.riskPercentage}%</p>
                <p className="text-sm" style={{ color: '#64748b' }}>{activeReportData.diabetes.riskLevel} Level</p>
              </div>
              <div className="p-5 rounded-xl text-center" style={{ border: '1px solid #e2e8f0' }}>
                <h3 className="font-bold mb-2" style={{ color: '#334155' }}>Hypertension</h3>
                <p className="text-4xl font-extrabold mb-1" style={{ color: '#0f172a' }}>{activeReportData.hypertension.riskPercentage}%</p>
                <p className="text-sm" style={{ color: '#64748b' }}>{activeReportData.hypertension.riskLevel} Level</p>
              </div>
              <div className="p-5 rounded-xl text-center" style={{ border: '1px solid #e2e8f0' }}>
                <h3 className="font-bold mb-2" style={{ color: '#334155' }}>Heart Disease</h3>
                <p className="text-4xl font-extrabold mb-1" style={{ color: '#0f172a' }}>{activeReportData.heartDisease.riskPercentage}%</p>
                <p className="text-sm" style={{ color: '#64748b' }}>{activeReportData.heartDisease.riskLevel} Level</p>
              </div>
            </div>

            <h2 className="text-xl font-bold p-3 rounded mb-6" style={{ backgroundColor: '#f1f5f9', color: '#0f172a' }}>AI Insights & Explainability</h2>
            
            <div className="mb-6">
              <h3 className="font-bold text-lg mb-2 pb-2" style={{ color: '#115e59', borderBottom: '1px solid #ccfbf1' }}>Heart Disease Analysis (Confidence: {activeReportData.heartDisease.confidenceScore}%)</h3>
              <p className="mb-3" style={{ color: '#334155' }}>{activeReportData.heartDisease.primaryInsight}</p>
              <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: '#475569' }}>
                {activeReportData.heartDisease.contributingFactors.map((f, i) => (
                  <li key={i}><strong>{f.name}</strong>: {f.description}</li>
                ))}
              </ul>
              <div className="mt-3 p-3 rounded text-sm" style={{ backgroundColor: '#f0fdfa', color: '#134e4a', border: '1px solid #ccfbf1' }}>
                <strong>Recommendation:</strong> Schedule regular cardiovascular checkups and maintain a heart-healthy diet.
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-lg mb-2 pb-2" style={{ color: '#115e59', borderBottom: '1px solid #ccfbf1' }}>Diabetes Analysis (Confidence: {activeReportData.diabetes.confidenceScore}%)</h3>
              <p className="mb-3" style={{ color: '#334155' }}>{activeReportData.diabetes.primaryInsight}</p>
              <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: '#475569' }}>
                {activeReportData.diabetes.contributingFactors.map((f, i) => (
                  <li key={i}><strong>{f.name}</strong>: {f.description}</li>
                ))}
              </ul>
              <div className="mt-3 p-3 rounded text-sm" style={{ backgroundColor: '#f0fdfa', color: '#134e4a', border: '1px solid #ccfbf1' }}>
                <strong>Recommendation:</strong> Monitor blood sugar levels closely and consult with an endocrinologist if risk remains high.
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="font-bold text-lg mb-2 pb-2" style={{ color: '#115e59', borderBottom: '1px solid #ccfbf1' }}>Hypertension Analysis (Confidence: {activeReportData.hypertension.confidenceScore}%)</h3>
              <p className="mb-3" style={{ color: '#334155' }}>{activeReportData.hypertension.primaryInsight}</p>
              <ul className="list-disc pl-5 space-y-1 text-sm" style={{ color: '#475569' }}>
                {activeReportData.hypertension.contributingFactors.map((f, i) => (
                  <li key={i}><strong>{f.name}</strong>: {f.description}</li>
                ))}
              </ul>
              <div className="mt-3 p-3 rounded text-sm" style={{ backgroundColor: '#f0fdfa', color: '#134e4a', border: '1px solid #ccfbf1' }}>
                <strong>Recommendation:</strong> Manage stress, reduce sodium intake, and track your blood pressure daily.
              </div>
            </div>

            <div className="mt-12 pt-6 text-center text-sm" style={{ borderTop: '1px solid #e2e8f0', color: '#64748b' }}>
              <p>⚠️ <strong>Educational Disclaimer:</strong> This is an educational AI risk assessment tool for demonstration purposes only.</p>
              <p>It does not constitute formal medical diagnoses, clinical advice, or a substitute for professional healthcare.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
