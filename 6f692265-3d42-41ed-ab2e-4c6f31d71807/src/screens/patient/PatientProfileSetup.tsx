import React from 'react';
import {
  ArrowLeft,
  Camera,
  User,
  Calendar,
  Activity,
  Droplet } from
'lucide-react';
import { Button } from '../../components/ds/Button';
import { Input } from '../../components/ds/Input';
export function PatientProfileSetup() {
  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center border-b border-slate-100">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Complete Profile</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        {/* Avatar Upload */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-brand-surfaceDark border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400">
              <User size={40} strokeWidth={1.5} />
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-brand-blue text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white">
              <Camera size={14} />
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-3">Upload Profile Picture</p>
        </div>

        <div className="space-y-5 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Aarav"
              defaultValue="Aarav" />
            
            <Input
              label="Last Name"
              placeholder="Sharma"
              defaultValue="Sharma" />
            
          </div>

          <Input
            label="Date of Birth"
            type="date"
            icon={<Calendar size={20} />}
            defaultValue="1990-05-15" />
          

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-brand-dark mb-1.5">
                Gender
              </label>
              <select className="w-full bg-brand-surfaceDark border border-slate-200 rounded-xl px-4 py-3 text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue appearance-none">
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-brand-dark mb-1.5">
                Blood Group
              </label>
              <select className="w-full bg-brand-surfaceDark border border-slate-200 rounded-xl px-4 py-3 text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue appearance-none">
                <option>O+</option>
                <option>O-</option>
                <option>A+</option>
                <option>A-</option>
                <option>B+</option>
                <option>B-</option>
                <option>AB+</option>
                <option>AB-</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Height (cm)"
              placeholder="175"
              type="number"
              icon={<Activity size={20} />} />
            
            <Input
              label="Weight (kg)"
              placeholder="70"
              type="number"
              icon={<Activity size={20} />} />
            
          </div>
        </div>

        <Button fullWidth size="lg">
          Save & Continue
        </Button>
      </div>
    </div>);

}