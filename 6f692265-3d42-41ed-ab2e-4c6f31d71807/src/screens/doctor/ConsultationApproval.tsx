import React from 'react';
import { ArrowLeft, CheckCircle, Calendar, Clock, Video } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Card } from '../../components/ds/Card';
export function ConsultationApproval() {
  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center border-b border-slate-100 bg-white z-10">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Approve Request</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-full bg-slate-200 overflow-hidden mb-3">
            <img
              src="https://i.pravatar.cc/150?u=aarav"
              alt="Patient"
              className="w-full h-full object-cover" />
            
          </div>
          <h2 className="text-xl font-bold text-brand-dark">Aarav Sharma</h2>
          <p className="text-sm text-slate-500">
            Requested a Video Consultation
          </p>
        </div>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Requested Time
        </h3>
        <Card className="p-4 mb-6 border-2 border-brand-teal/20 bg-brand-teal/5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center text-brand-dark font-bold">
              <Calendar size={18} className="text-brand-teal mr-2" />
              Today, Oct 24
            </div>
            <div className="flex items-center text-brand-dark font-bold">
              <Clock size={18} className="text-brand-teal mr-2" />
              10:30 AM
            </div>
          </div>
          <div className="flex items-center text-slate-600 text-sm">
            <Video size={16} className="mr-2" /> 30 min Video Call
          </div>
        </Card>

        <h3 className="text-sm font-bold text-brand-dark mb-3">
          Reason for Visit
        </h3>
        <Card className="p-4 mb-8">
          <p className="text-sm text-slate-600 leading-relaxed">
            "I've been experiencing severe headaches with visual auras for the
            past two days. The AI prediction suggested Migraine with Aura and
            recommended I consult a specialist."
          </p>
        </Card>

        <div className="space-y-3">
          <Button
            fullWidth
            size="lg"
            className="bg-brand-teal hover:bg-brand-tealLight shadow-brand-teal/20">
            
            Approve & Schedule
          </Button>
          <Button fullWidth size="lg" variant="outline">
            Propose New Time
          </Button>
        </div>
      </div>
    </div>);

}