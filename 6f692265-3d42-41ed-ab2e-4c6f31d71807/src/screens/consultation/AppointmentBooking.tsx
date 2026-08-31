import React, { useState } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { Button } from '../../components/ds/Button';
export function AppointmentBooking() {
  const [selectedDate, setSelectedDate] = useState(24);
  const [selectedTime, setSelectedTime] = useState('10:30 AM');
  const dates = [
  {
    day: 'Mon',
    date: 23
  },
  {
    day: 'Tue',
    date: 24
  },
  {
    day: 'Wed',
    date: 25
  },
  {
    day: 'Thu',
    date: 26
  },
  {
    day: 'Fri',
    date: 27
  }];

  const times = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM'];

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center bg-white z-10 shadow-sm border-b border-slate-100">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-4">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Book Appointment</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-32">
        <div className="flex items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="w-14 h-14 rounded-xl bg-slate-200 mr-4 overflow-hidden">
            <img
              src="https://i.pravatar.cc/150?u=dr_anika"
              alt="Doctor"
              className="w-full h-full object-cover" />
            
          </div>
          <div>
            <h2 className="text-base font-bold text-brand-dark">
              Dr. Anika Verma
            </h2>
            <p className="text-xs text-brand-blue font-medium">Neurologist</p>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-brand-dark flex items-center">
              <CalendarIcon size={16} className="mr-2 text-brand-blue" /> Select
              Date
            </h3>
            <span className="text-xs font-bold text-brand-blue">October</span>
          </div>

          <div className="flex justify-between">
            {dates.map((d) =>
            <button
              key={d.date}
              onClick={() => setSelectedDate(d.date)}
              className={`flex flex-col items-center justify-center w-14 h-16 rounded-xl transition-all ${selectedDate === d.date ? 'bg-brand-blue text-white shadow-md shadow-brand-blue/20' : 'bg-white text-slate-600 border border-slate-200'}`}>
              
                <span className="text-[10px] uppercase font-bold mb-1 opacity-80">
                  {d.day}
                </span>
                <span className="text-lg font-bold">{d.date}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-sm font-bold text-brand-dark flex items-center mb-4">
            <Clock size={16} className="mr-2 text-brand-blue" /> Select Time
          </h3>

          <div className="grid grid-cols-3 gap-3">
            {times.map((time) =>
            <button
              key={time}
              onClick={() => setSelectedTime(time)}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all ${selectedTime === time ? 'bg-brand-blue text-white shadow-md shadow-brand-blue/20' : 'bg-white text-slate-600 border border-slate-200'}`}>
              
                {time}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-6 rounded-b-[2.5rem]">
        <Button fullWidth size="lg">
          Confirm Booking
        </Button>
      </div>
    </div>);

}