import React from 'react';
import {
  ArrowLeft,
  User,
  Bell,
  Shield,
  Globe,
  Moon,
  ChevronRight,
  LogOut } from
'lucide-react';
export function Settings() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="mb-8">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">
            Account
          </h3>
          <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
            <button className="w-full p-4 flex items-center justify-between border-b border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-brand-blue/10 text-brand-blue flex items-center justify-center mr-3">
                  <User size={16} />
                </div>
                <span className="text-sm font-medium text-brand-dark">
                  Personal Information
                </span>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
            <button className="w-full p-4 flex items-center justify-between border-b border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center mr-3">
                  <Shield size={16} />
                </div>
                <span className="text-sm font-medium text-brand-dark">
                  Privacy & Security
                </span>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
            <button className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mr-3">
                  <Bell size={16} />
                </div>
                <span className="text-sm font-medium text-brand-dark">
                  Notifications
                </span>
              </div>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">
            Preferences
          </h3>
          <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
            <div className="w-full p-4 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mr-3">
                  <Globe size={16} />
                </div>
                <span className="text-sm font-medium text-brand-dark">
                  Language
                </span>
              </div>
              <span className="text-xs font-medium text-slate-500 flex items-center">
                English <ChevronRight size={16} className="ml-1" />
              </span>
            </div>
            <div className="w-full p-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mr-3">
                  <Moon size={16} />
                </div>
                <span className="text-sm font-medium text-brand-dark">
                  Dark Mode
                </span>
              </div>
              <div className="w-10 h-5 bg-slate-200 rounded-full p-0.5">
                <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
              </div>
            </div>
          </div>
        </div>

        <button className="w-full p-4 bg-white rounded-2xl border border-rose-100 shadow-sm flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-colors">
          <LogOut size={18} className="mr-2" />
          <span className="text-sm font-bold">Log Out</span>
        </button>
      </div>
    </div>);

}