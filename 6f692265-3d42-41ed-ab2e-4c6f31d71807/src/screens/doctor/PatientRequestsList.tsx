import React from 'react';
import { ArrowLeft, Search, Filter, Clock, CheckCircle } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function PatientRequestsList() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex flex-col z-10 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold text-brand-dark">
              Patient Requests
            </h1>
          </div>
          <button className="w-10 h-10 bg-brand-surfaceDark rounded-full flex items-center justify-center text-slate-600">
            <Filter size={18} />
          </button>
        </div>

        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          
          <input
            type="text"
            placeholder="Search patients..."
            className="w-full bg-brand-surfaceDark border-none rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-teal/20" />
          
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b border-slate-200">
          <button className="pb-2 text-sm font-bold text-brand-teal border-b-2 border-brand-teal">
            Pending (5)
          </button>
          <button className="pb-2 text-sm font-medium text-slate-400">
            Reviewed (12)
          </button>
        </div>

        <div className="space-y-4">
          <Card className="p-4 border-l-4 border-l-rose-500">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden mr-3">
                  <img
                    src="https://i.pravatar.cc/150?u=aarav"
                    alt="Patient"
                    className="w-full h-full object-cover" />
                  
                </div>
                <div>
                  <h4 className="text-sm font-bold text-brand-dark">
                    Aarav Sharma
                  </h4>
                  <p className="text-xs text-slate-500">
                    Requested 2 hours ago
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                URGENT
              </span>
            </div>
            <div className="bg-brand-surfaceDark rounded-lg p-3 mb-3 flex items-center">
              <div className="w-8 h-8 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mr-3 shrink-0">
                <span className="text-xs font-bold">87%</span>
              </div>
              <div>
                <p className="text-xs font-bold text-brand-dark">
                  Migraine with Aura
                </p>
                <p className="text-[10px] text-slate-500">
                  AI Confidence Score
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="flex-1 py-2 bg-brand-teal text-white rounded-lg text-xs font-bold shadow-md shadow-brand-teal/20">
                Review Now
              </button>
            </div>
          </Card>

          <Card className="p-4 border-l-4 border-l-amber-400">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden mr-3">
                  <img
                    src="https://i.pravatar.cc/150?u=maya"
                    alt="Patient"
                    className="w-full h-full object-cover" />
                  
                </div>
                <div>
                  <h4 className="text-sm font-bold text-brand-dark">
                    Maya Rodriguez
                  </h4>
                  <p className="text-xs text-slate-500">
                    Requested 5 hours ago
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-brand-surfaceDark rounded-lg p-3 mb-3 flex items-center">
              <div className="w-8 h-8 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mr-3 shrink-0">
                <span className="text-xs font-bold">92%</span>
              </div>
              <div>
                <p className="text-xs font-bold text-brand-dark">
                  Type 2 Diabetes Risk
                </p>
                <p className="text-[10px] text-slate-500">
                  AI Confidence Score
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="flex-1 py-2 bg-brand-teal text-white rounded-lg text-xs font-bold shadow-md shadow-brand-teal/20">
                Review Now
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>);

}