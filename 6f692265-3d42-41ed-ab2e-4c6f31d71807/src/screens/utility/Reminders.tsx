import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Calendar, Clock, Trash2, X, PlusCircle } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { Button } from '../../components/ds/Button';
import { useHealthContext, HealthReminder } from '../../context/HealthContext';

const REMINDER_TYPES = [
  'Medicine', 'Exercise', 'Health assessment', 'Doctor appointment', 'Blood pressure check', 'Blood sugar check'
];

export function Reminders() {
  const navigate = useNavigate();
  const { reminders, addReminder, toggleReminder, deleteReminder, addNotification } = useHealthContext();
  const [showAddForm, setShowAddForm] = useState(false);

  // New Reminder State
  const [title, setTitle] = useState('');
  const [type, setType] = useState<HealthReminder['type']>('Medicine');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [repeat, setRepeat] = useState<HealthReminder['repeat']>('None');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;

    addReminder({
      title,
      type,
      date,
      time,
      repeat,
      active: true
    });

    // Reset fields
    setTitle('');
    setType('Medicine');
    setDate('');
    setTime('');
    setRepeat('None');
    setShowAddForm(false);
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/dashboard/patient')}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Health Reminders</h1>
        <button 
          className="w-10 h-10 bg-brand-teal/10 text-brand-teal rounded-full flex items-center justify-center hover:bg-brand-teal/20 transition-colors"
          onClick={() => setShowAddForm(true)}
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24 space-y-4">
        {reminders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <Calendar size={40} className="text-slate-300 mb-3" />
            <p className="text-xs text-slate-500 font-bold">No active reminders</p>
            <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mb-4">Set schedules for pills, checkups, or exercise.</p>
            <Button size="sm" onClick={() => setShowAddForm(true)}>Add Reminder</Button>
          </div>
        ) : (
          reminders.map(rem => {
          const getReminderActionLabel = (type: HealthReminder['type']) => {
            switch (type) {
              case 'Health assessment': return 'Start Assessment';
              case 'Doctor appointment': return 'Consult Doctor';
              case 'Blood pressure check':
              case 'Blood sugar check': return 'Log Vitals Now';
              case 'Medicine': return 'Mark as Taken';
              case 'Exercise': return 'Mark as Done';
              default: return 'Action';
            }
          };

          const handleReminderAction = (r: HealthReminder) => {
            if (r.type === 'Health assessment') {
              navigate('/assessment');
            } else if (r.type === 'Doctor appointment') {
              navigate('/consultation/doctors');
            } else if (r.type === 'Blood pressure check' || r.type === 'Blood sugar check') {
              navigate('/assessment');
            } else {
              // Mark as taken/done: trigger notification and toggle active state
              if (addNotification) {
                addNotification(
                  'Reminder Logged',
                  `Successfully completed: "${r.title}".`,
                  'reminder',
                  'success'
                );
              }
              toggleReminder(r.id);
            }
          };

          return (
            <Card key={rem.id} className={`p-4 bg-white border border-slate-100 shadow-sm flex flex-col transition-opacity ${!rem.active ? 'opacity-60' : ''}`}>
              <div className="flex items-center justify-between w-full mb-3">
                <div className="flex-1 mr-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-[8px] font-bold bg-brand-teal/10 text-brand-teal px-2 py-0.5 rounded-full uppercase">
                      {rem.type}
                    </span>
                    {rem.repeat !== 'None' && (
                      <span className="text-[8px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full uppercase">
                        🔁 {rem.repeat}
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 mt-1.5">{rem.title}</h4>
                  <div className="flex items-center space-x-3 text-[9px] text-slate-400 font-semibold mt-1">
                    <span className="flex items-center"><Calendar size={10} className="mr-1" /> {rem.date}</span>
                    <span className="flex items-center"><Clock size={10} className="mr-1" /> {rem.time}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 shrink-0">
                  {/* Active Toggle Switch */}
                  <button 
                    onClick={() => toggleReminder(rem.id)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:outline-none ${rem.active ? 'bg-brand-teal' : 'bg-slate-200'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${rem.active ? 'translate-x-4' : 'translate-x-0'}`}></div>
                  </button>
                  
                  {/* Delete Button */}
                  <button 
                    className="p-1.5 text-slate-350 hover:text-rose-500 transition-colors"
                    onClick={() => deleteReminder(rem.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {rem.active && (
                <button
                  type="button"
                  onClick={() => handleReminderAction(rem)}
                  className="w-full text-center py-2 bg-slate-50 hover:bg-brand-teal/10 hover:text-brand-teal text-slate-700 rounded-xl text-[10px] font-extrabold transition-all border border-slate-150 cursor-pointer mt-1"
                >
                  {getReminderActionLabel(rem.type)}
                </button>
              )}
            </Card>
          );
        })
        )}
      </div>

      {/* Add Reminder Modal overlay */}
      {showAddForm && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex flex-col justify-end">
          <form 
            onSubmit={handleSubmit}
            className="bg-white rounded-t-[2.5rem] p-6 space-y-5 shadow-2xl animate-slideUp"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-bold text-brand-dark flex items-center">
                <PlusCircle size={16} className="text-brand-teal mr-1.5" /> Create Reminder
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-1 bg-slate-50 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Reminder Title</label>
              <input
                type="text"
                placeholder="e.g. Take blood sugar pill"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-250 rounded-xl px-4 py-3 text-xs font-semibold text-slate-750 focus:outline-none focus:border-brand-teal"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Reminder Type</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-250 rounded-xl px-3 py-3 text-xs font-semibold text-slate-750 focus:outline-none"
                >
                  {REMINDER_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Repeat Option</label>
                <select
                  value={repeat}
                  onChange={e => setRepeat(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-250 rounded-xl px-3 py-3 text-xs font-semibold text-slate-750 focus:outline-none"
                >
                  <option value="None">None</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-250 rounded-xl px-3 py-3 text-xs font-semibold text-slate-750 focus:outline-none"
                  required
                />
              </div>
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-250 rounded-xl px-3 py-3 text-xs font-semibold text-slate-750 focus:outline-none"
                  required
                />
              </div>
            </div>

            <Button fullWidth type="submit" className="mt-4">
              Save Reminder
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
