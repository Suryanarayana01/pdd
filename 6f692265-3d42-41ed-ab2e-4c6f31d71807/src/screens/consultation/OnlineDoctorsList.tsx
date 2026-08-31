import React from 'react';
import {
  ArrowLeft,
  Search,
  Filter,
  Star,
  Video,
  MessageCircle } from
'lucide-react';
import { Card } from '../../components/ds/Card';
export function OnlineDoctorsList() {
  const doctors = [
  {
    name: 'Dr. Anika Verma',
    spec: 'Neurologist',
    rating: 4.9,
    reviews: 124,
    exp: '12 Yrs',
    img: 'dr_anika',
    online: true
  },
  {
    name: 'Dr. Rajesh Kumar',
    spec: 'Cardiologist',
    rating: 4.8,
    reviews: 89,
    exp: '15 Yrs',
    img: 'dr_rajesh',
    online: true
  },
  {
    name: 'Dr. Sarah Lee',
    spec: 'General Physician',
    rating: 4.7,
    reviews: 210,
    exp: '8 Yrs',
    img: 'dr_sarah',
    online: false
  }];

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 bg-white flex flex-col z-10 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold text-brand-dark">Find a Doctor</h1>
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
            placeholder="Search by name or specialty..."
            className="w-full bg-brand-surfaceDark border-none rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20" />
          
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        {/* Categories */}
        <div className="flex space-x-3 mb-6 overflow-x-auto hide-scrollbar pb-2">
          <button className="px-4 py-2 bg-brand-blue text-white rounded-full text-sm font-medium whitespace-nowrap shadow-md shadow-brand-blue/20">
            All
          </button>
          <button className="px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-full text-sm font-medium whitespace-nowrap">
            Neurology
          </button>
          <button className="px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-full text-sm font-medium whitespace-nowrap">
            Cardiology
          </button>
          <button className="px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-full text-sm font-medium whitespace-nowrap">
            General
          </button>
        </div>

        <div className="space-y-4">
          {doctors.map((doc, i) =>
          <Card key={i} className="p-4 flex flex-col">
              <div className="flex items-start mb-4">
                <div className="relative w-16 h-16 rounded-xl bg-slate-200 mr-4 shrink-0">
                  <img
                  src={`https://i.pravatar.cc/150?u=${doc.img}`}
                  alt={doc.name}
                  className="w-full h-full rounded-xl object-cover" />
                
                  {doc.online &&
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                }
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-brand-dark">
                    {doc.name}
                  </h3>
                  <p className="text-xs text-brand-blue font-medium mb-1">
                    {doc.spec}
                  </p>
                  <div className="flex items-center text-xs text-slate-500">
                    <span className="flex items-center text-amber-500 font-bold mr-2">
                      <Star size={12} className="fill-amber-500 mr-0.5" />{' '}
                      {doc.rating}
                    </span>
                    <span className="mr-2">({doc.reviews} reviews)</span>
                    <span>• {doc.exp}</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <button className="flex-1 py-2 bg-brand-surfaceDark text-brand-dark rounded-lg text-xs font-bold flex items-center justify-center hover:bg-slate-200">
                  <MessageCircle size={14} className="mr-1.5" /> Chat
                </button>
                <button className="flex-1 py-2 bg-brand-blue text-white rounded-lg text-xs font-bold flex items-center justify-center shadow-md shadow-brand-blue/20">
                  <Video size={14} className="mr-1.5" /> Book Video
                </button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>);

}