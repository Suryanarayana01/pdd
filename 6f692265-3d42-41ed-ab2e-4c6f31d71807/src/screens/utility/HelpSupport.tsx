import React from 'react';
import {
  ArrowLeft,
  Search,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  ChevronRight } from
'lucide-react';
import { Card } from '../../components/ds/Card';
export function HelpSupport() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex flex-col z-10 shadow-sm">
        <div className="flex items-center mb-4">
          <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold text-brand-dark">Help & Support</h1>
        </div>

        <div className="relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          
          <input
            type="text"
            placeholder="Search for help..."
            className="w-full bg-brand-surfaceDark border-none rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20" />
          
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <h3 className="text-sm font-bold text-brand-dark mb-3">Contact Us</h3>
        <div className="grid grid-cols-2 gap-3 mb-8">
          <Card className="p-4 flex flex-col items-center text-center hover:border-brand-blue hover:bg-brand-blue/5 cursor-pointer transition-colors">
            <div className="w-10 h-10 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center mb-2">
              <MessageCircle size={20} />
            </div>
            <h4 className="text-sm font-bold text-brand-dark">Live Chat</h4>
            <p className="text-[10px] text-slate-500">Usually replies in 5m</p>
          </Card>
          <Card className="p-4 flex flex-col items-center text-center hover:border-brand-teal hover:bg-brand-teal/5 cursor-pointer transition-colors">
            <div className="w-10 h-10 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mb-2">
              <Phone size={20} />
            </div>
            <h4 className="text-sm font-bold text-brand-dark">Call Us</h4>
            <p className="text-[10px] text-slate-500">24/7 Support</p>
          </Card>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-3">FAQ</h3>
        <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
          <button className="w-full p-4 flex items-start justify-between border-b border-slate-100 hover:bg-slate-50 text-left">
            <span className="text-sm font-medium text-brand-dark pr-4">
              How accurate are the AI predictions?
            </span>
            <ChevronRight
              size={16}
              className="text-slate-400 shrink-0 mt-0.5" />
            
          </button>
          <button className="w-full p-4 flex items-start justify-between border-b border-slate-100 hover:bg-slate-50 text-left">
            <span className="text-sm font-medium text-brand-dark pr-4">
              How do I book a video consultation?
            </span>
            <ChevronRight
              size={16}
              className="text-slate-400 shrink-0 mt-0.5" />
            
          </button>
          <button className="w-full p-4 flex items-start justify-between hover:bg-slate-50 text-left">
            <span className="text-sm font-medium text-brand-dark pr-4">
              Is my medical data secure?
            </span>
            <ChevronRight
              size={16}
              className="text-slate-400 shrink-0 mt-0.5" />
            
          </button>
        </div>
      </div>
    </div>);

}