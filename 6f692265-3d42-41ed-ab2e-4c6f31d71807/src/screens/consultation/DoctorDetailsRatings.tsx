import React from 'react';
import { ArrowLeft, Star, Calendar, Clock, Video } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
export function DoctorDetailsRatings() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Doctor Profile</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-32">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden mb-3 shadow-md">
            <img
              src="https://i.pravatar.cc/150?u=dr_anika"
              alt="Doctor"
              className="w-full h-full object-cover" />
            
          </div>
          <h2 className="text-xl font-bold text-brand-dark">Dr. Anika Verma</h2>
          <p className="text-sm text-brand-blue font-medium mb-2">
            Neurologist
          </p>
          <div className="flex items-center justify-center space-x-4 text-sm">
            <div className="flex flex-col items-center">
              <span className="font-bold text-brand-dark">12+</span>
              <span className="text-xs text-slate-500">Years Exp.</span>
            </div>
            <div className="w-px h-8 bg-slate-200"></div>
            <div className="flex flex-col items-center">
              <span className="font-bold text-brand-dark flex items-center">
                <Star
                  size={14}
                  className="text-amber-400 fill-amber-400 mr-1" />
                {' '}
                4.9
              </span>
              <span className="text-xs text-slate-500">124 Reviews</span>
            </div>
            <div className="w-px h-8 bg-slate-200"></div>
            <div className="flex flex-col items-center">
              <span className="font-bold text-brand-dark">1.5k+</span>
              <span className="text-xs text-slate-500">Patients</span>
            </div>
          </div>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-2">About</h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          Specializes in headache disorders and stroke management. Highly rated
          for clear explanations of AI diagnostic reports.
        </p>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Patient Reviews
        </h3>
        <Card className="p-4 mb-4">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-slate-200 mr-2 overflow-hidden">
                <img src="https://i.pravatar.cc/150?u=user1" alt="User" />
              </div>
              <span className="text-sm font-bold text-brand-dark">
                Rahul M.
              </span>
            </div>
            <div className="flex text-amber-400">
              <Star size={12} className="fill-amber-400" />
              <Star size={12} className="fill-amber-400" />
              <Star size={12} className="fill-amber-400" />
              <Star size={12} className="fill-amber-400" />
              <Star size={12} className="fill-amber-400" />
            </div>
          </div>
          <p className="text-xs text-slate-600">
            Very patient and explained my AI report in simple terms. Highly
            recommended!
          </p>
        </Card>
      </div>

      {/* Bottom Action */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-6 rounded-b-[2.5rem]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-500">Consultation Fee</p>
            <p className="text-lg font-bold text-brand-dark">$45.00</p>
          </div>
        </div>
        <Button fullWidth size="lg">
          Book Appointment
        </Button>
      </div>
    </div>);

}