import React from 'react';
import {
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Send,
  FileText } from
'lucide-react';
export function ChatConsultation() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center">
          <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-3">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center">
            <div className="relative w-10 h-10 rounded-full bg-slate-200 mr-3 overflow-hidden">
              <img
                src="https://i.pravatar.cc/150?u=dr_anika"
                alt="Doctor"
                className="w-full h-full object-cover" />
              
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-brand-dark leading-tight">
                Dr. Anika Verma
              </h2>
              <p className="text-[10px] text-emerald-500 font-medium">Online</p>
            </div>
          </div>
        </div>
        <button className="text-slate-400 hover:text-brand-dark">
          <MoreVertical size={20} />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 flex flex-col space-y-4">
        <div className="text-center mb-4">
          <span className="bg-slate-200 text-slate-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase">
            Today
          </span>
        </div>

        {/* System Message */}
        <div className="flex justify-center">
          <div className="bg-brand-blue/10 text-brand-blue text-xs px-4 py-2 rounded-xl flex items-center max-w-[80%] text-center">
            <FileText size={14} className="mr-2 shrink-0" />
            <span>You shared your AI Prediction Report</span>
          </div>
        </div>

        {/* Doctor Message */}
        <div className="flex items-end">
          <div className="w-8 h-8 rounded-full bg-slate-200 mr-2 overflow-hidden shrink-0">
            <img
              src="https://i.pravatar.cc/150?u=dr_anika"
              alt="Doctor"
              className="w-full h-full object-cover" />
            
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none p-3 max-w-[75%] shadow-sm">
            <p className="text-sm text-brand-dark">
              Hello Aarav. I've reviewed your AI report. The symptoms do
              strongly suggest Migraine with Aura.
            </p>
            <span className="text-[10px] text-slate-400 mt-1 block text-right">
              10:32 AM
            </span>
          </div>
        </div>

        {/* Doctor Message 2 */}
        <div className="flex items-end mt-2">
          <div className="w-8 h-8 mr-2 shrink-0"></div> {/* Spacer */}
          <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none p-3 max-w-[75%] shadow-sm">
            <p className="text-sm text-brand-dark">
              How often are you experiencing these visual disturbances before
              the headache starts?
            </p>
            <span className="text-[10px] text-slate-400 mt-1 block text-right">
              10:33 AM
            </span>
          </div>
        </div>

        {/* Patient Message */}
        <div className="flex items-end justify-end">
          <div className="bg-brand-blue text-white rounded-2xl rounded-br-none p-3 max-w-[75%] shadow-sm shadow-brand-blue/20">
            <p className="text-sm">
              Hi Dr. Verma. It's happened three times in the last month. The
              aura usually lasts about 20 minutes before the pain hits.
            </p>
            <span className="text-[10px] text-brand-blueLight mt-1 block text-right">
              10:35 AM
            </span>
          </div>
        </div>

        {/* Typing Indicator */}
        <div className="flex items-end mt-2">
          <div className="w-8 h-8 rounded-full bg-slate-200 mr-2 overflow-hidden shrink-0">
            <img
              src="https://i.pravatar.cc/150?u=dr_anika"
              alt="Doctor"
              className="w-full h-full object-cover" />
            
          </div>
          <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none p-3 shadow-sm flex space-x-1">
            <div
              className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
              style={{
                animationDelay: '0ms'
              }}>
            </div>
            <div
              className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
              style={{
                animationDelay: '150ms'
              }}>
            </div>
            <div
              className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"
              style={{
                animationDelay: '300ms'
              }}>
            </div>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-4 pb-8 rounded-b-[2.5rem] flex items-center">
        <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-brand-blue transition-colors shrink-0">
          <Paperclip size={20} />
        </button>
        <input
          type="text"
          placeholder="Type a message..."
          className="flex-1 bg-brand-surfaceDark border-none rounded-full px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 mx-2" />
        
        <button className="w-10 h-10 bg-brand-blue text-white rounded-full flex items-center justify-center shadow-md shadow-brand-blue/20 shrink-0">
          <Send size={18} className="ml-0.5" />
        </button>
      </div>
    </div>);

}