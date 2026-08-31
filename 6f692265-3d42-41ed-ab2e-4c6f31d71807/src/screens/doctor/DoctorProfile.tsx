import React from 'react';
import { ArrowLeft, Star, MapPin, Clock, Award, Shield } from 'lucide-react';
import { Card } from '../../components/ds/Card';
export function DoctorProfile() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between z-10 absolute top-0 w-full">
        <button className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm text-slate-800">
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-24">
        {/* Hero Image */}
        <div className="h-64 bg-slate-200 relative">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=800"
            alt="Doctor"
            className="w-full h-full object-cover" />
          
          <div className="absolute inset-0 bg-gradient-to-t from-brand-surface to-transparent"></div>
        </div>

        <div className="px-6 -mt-16 relative z-10">
          <div className="flex justify-between items-end mb-4">
            <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
              <img
                src="https://i.pravatar.cc/150?u=dr_anika"
                alt="Profile"
                className="w-full h-full rounded-xl object-cover" />
              
            </div>
            <div className="bg-white px-3 py-1.5 rounded-full shadow-sm flex items-center mb-2">
              <Star size={14} className="text-amber-400 fill-amber-400 mr-1" />
              <span className="text-sm font-bold text-brand-dark">4.9</span>
              <span className="text-xs text-slate-400 ml-1">(124)</span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-brand-dark mb-1">
            Dr. Anika Verma
          </h1>
          <p className="text-brand-teal font-medium text-sm mb-4">
            Neurologist • 12 Yrs Exp.
          </p>

          <div className="flex flex-wrap gap-2 mb-6">
            <span className="bg-brand-surfaceDark text-slate-600 px-3 py-1 rounded-full text-xs font-medium flex items-center">
              <Award size={12} className="mr-1" /> MD, DM
            </span>
            <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-medium flex items-center">
              <Shield size={12} className="mr-1" /> Verified
            </span>
          </div>

          <h3 className="text-sm font-bold text-brand-dark mb-2">About</h3>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Dr. Anika Verma is a senior neurologist specializing in headache
            disorders, epilepsy, and stroke management. She is known for her
            patient-centric approach and integration of AI diagnostics.
          </p>

          <div className="space-y-3 mb-6">
            <Card className="p-4 flex items-start">
              <MapPin
                size={20}
                className="text-brand-teal mr-3 shrink-0 mt-0.5" />
              
              <div>
                <h4 className="text-sm font-bold text-brand-dark">
                  MediTrust Central Hospital
                </h4>
                <p className="text-xs text-slate-500">
                  124 Health Avenue, New Delhi
                </p>
              </div>
            </Card>
            <Card className="p-4 flex items-start">
              <Clock
                size={20}
                className="text-brand-teal mr-3 shrink-0 mt-0.5" />
              
              <div>
                <h4 className="text-sm font-bold text-brand-dark">
                  Availability
                </h4>
                <p className="text-xs text-slate-500">
                  Mon - Fri • 09:00 AM - 05:00 PM
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>);

}