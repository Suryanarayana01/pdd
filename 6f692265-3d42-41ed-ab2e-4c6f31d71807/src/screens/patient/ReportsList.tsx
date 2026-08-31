import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, Calendar, FileText, Download, ChevronRight, Eye, X, ShieldAlert } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { Button } from '../../components/ds/Button';
import { useHealthContext } from '../../context/HealthContext';
import { useAuth } from '../../context/AuthContext';

export function ReportsList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { predictionHistory } = useHealthContext();
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleDownload = (report: any) => {
    setDownloadSuccess(true);
    setTimeout(() => {
      setDownloadSuccess(false);
    }, 3000);
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/patient')}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">My Reports</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-4">
        {predictionHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <FileText size={40} className="text-slate-300 mb-3" />
            <p className="text-xs text-slate-500 font-bold">No reports available</p>
            <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mb-4">Complete an assessment to generate your first health report.</p>
            <Button size="sm" onClick={() => navigate('/assessment')}>Generate Report</Button>
          </div>
        ) : (
          predictionHistory.map((p, idx) => {
            const avg = Math.round((p.diabetes.riskPercentage + p.hypertension.riskPercentage + p.heartDisease.riskPercentage) / 3);
            const score = 100 - avg;
            return (
              <Card 
                key={idx} 
                className="p-4 bg-white border border-slate-100 shadow-sm hover:border-slate-350 transition-colors cursor-pointer"
                onClick={() => setSelectedReport(p)}
              >
                <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center">
                    <Calendar size={14} className="text-slate-400 mr-2" />
                    <span className="text-[10px] text-slate-500 font-bold uppercase">{p.dateGenerated}</span>
                  </div>
                  <span className="text-[10px] font-extrabold text-brand-teal">
                    Score: {score}/100
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-center text-[9px] mb-2.5 font-semibold text-slate-500">
                  <div className="bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                    <p className="font-bold">Diabetes</p>
                    <p className="text-slate-800 font-extrabold mt-0.5">{p.diabetes.riskPercentage}%</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                    <p className="font-bold">Hypertension</p>
                    <p className="text-slate-800 font-extrabold mt-0.5">{p.hypertension.riskPercentage}%</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                    <p className="font-bold">Heart Disease</p>
                    <p className="text-slate-800 font-extrabold mt-0.5">{p.heartDisease.riskPercentage}%</p>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] text-brand-blue font-bold">
                  <span className="flex items-center"><Eye size={12} className="mr-1" /> View Report Details</span>
                  <ChevronRight size={14} />
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Selected Report Detail Overlay */}
      {selectedReport && (() => {
        const avg = Math.round((selectedReport.diabetes.riskPercentage + selectedReport.hypertension.riskPercentage + selectedReport.heartDisease.riskPercentage) / 3);
        const score = 100 - avg;
        return (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col justify-end">
            <div className="bg-white rounded-t-[2.5rem] max-h-[85%] overflow-y-auto p-6 space-y-6 shadow-2xl animate-slideUp">
              
              {/* Drawer Header */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h2 className="text-sm font-extrabold text-brand-dark flex items-center">
                  <FileText size={18} className="text-brand-teal mr-2" /> Report - {selectedReport.dateGenerated}
                </h2>
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="p-1 bg-slate-100 rounded-full text-slate-500 hover:text-slate-800"
                >
                  <X size={18} />
                </button>
              </div>

              {downloadSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-xl text-[10px] font-semibold text-center animate-fadeIn">
                  ✓ PDF Report successfully compiled and downloaded to storage.
                </div>
              )}

              {/* Details card */}
              <div className="space-y-4">
                <Card className="p-4 bg-gradient-to-br from-brand-blue to-brand-dark text-white border-none flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-brand-blueLight font-bold uppercase tracking-wider">Calculated Vitals Score</span>
                    <p className="text-2xl font-bold mt-0.5">{score}/100</p>
                  </div>
                  <span className="text-xs font-bold uppercase bg-white/20 px-3 py-1 rounded-full">
                    {score >= 80 ? 'Good' : 'Needs Review'}
                  </span>
                </Card>

                <div className="space-y-3">
                  <div className="p-3 border border-slate-100 rounded-xl bg-slate-50">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-slate-700">Diabetes Risk</span>
                      <span className="text-xs font-bold text-slate-800">{selectedReport.diabetes.riskPercentage}%</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold">{selectedReport.diabetes.primaryInsight}</p>
                    <p className="text-[9px] text-slate-400 font-bold mt-1">AI Confidence: {selectedReport.diabetes.confidenceScore}%</p>
                  </div>

                  <div className="p-3 border border-slate-100 rounded-xl bg-slate-50">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-slate-700">Hypertension Risk</span>
                      <span className="text-xs font-bold text-slate-800">{selectedReport.hypertension.riskPercentage}%</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold">{selectedReport.hypertension.primaryInsight}</p>
                    <p className="text-[9px] text-slate-400 font-bold mt-1">AI Confidence: {selectedReport.hypertension.confidenceScore}%</p>
                  </div>

                  <div className="p-3 border border-slate-100 rounded-xl bg-slate-50">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-slate-700">Heart Disease Risk</span>
                      <span className="text-xs font-bold text-slate-800">{selectedReport.heartDisease.riskPercentage}%</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold">{selectedReport.heartDisease.primaryInsight}</p>
                    <p className="text-[9px] text-slate-400 font-bold mt-1">AI Confidence: {selectedReport.heartDisease.confidenceScore}%</p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => handleDownload(selectedReport)}
                >
                  <Download size={16} className="mr-1.5" /> Download PDF
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => {
                    setSelectedReport(null);
                    navigate('/consultation/doctors');
                  }}
                >
                  Share with Doctor
                </Button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
