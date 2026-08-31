import { Link, useParams, useNavigate } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Calendar, Clock, Video, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

export default function AppointmentBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doctors, bookAppointment } = useHealthContext();
  const { user } = useAuth();

  const doc = doctors.find(d => d.id === id);

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [consultationType, setConsultationType] = useState<'Video' | 'Chat'>('Video');
  const [isBooked, setIsBooked] = useState(false);

  if (!doc) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Clinician Not Found</h2>
        <Link to="/consultation/doctors" className="text-teal-600 font-bold hover:underline">Return to List</Link>
      </div>
    );
  }

  // Generate next 3 days
  const getDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 3; i++) {
      const nextDay = new Date(today);
      nextDay.setDate(today.getDate() + i);
      dates.push({
        label: nextDay.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }),
        value: nextDay.toLocaleDateString()
      });
    }
    return dates;
  };

  const times = ['09:30 AM', '11:00 AM', '02:30 PM', '04:00 PM'];

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;

    bookAppointment({
      doctorId: doc.id,
      doctorName: doc.name,
      patientName: user?.name || 'Sandbox Patient',
      patientEmail: user?.email || 'patient@example.com',
      date: selectedDate,
      time: selectedTime,
      type: consultationType
    });

    setIsBooked(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 1500);
  };

  if (isBooked) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center glass-card rounded-3xl mt-12 space-y-4">
        <div className="w-16 h-16 bg-teal-100 border border-teal-200 rounded-full flex items-center justify-center text-teal-600 mx-auto">
          <CheckCircle2 size={36} className="animate-bounce" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Appointment Scheduled!</h2>
        <p className="text-slate-500 text-sm">Your consultation with {doc.name} has been successfully booked for {selectedDate} at {selectedTime}.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link to={`/consultation/doctor/${doc.id}`} className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 transition-colors shadow-sm inline-flex items-center gap-2">
          <ArrowLeft size={18} /> <span className="text-xs font-bold pr-2">Doctor Profile</span>
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Selection Form */}
        <div className="md:col-span-2">
          <form onSubmit={handleBooking} className="glass-card p-6 rounded-2xl space-y-6">
            <h2 className="text-2xl font-extrabold text-slate-950">Book Consultation</h2>

            {/* Date Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Select Date</label>
              <div className="grid grid-cols-3 gap-3">
                {getDates().map(d => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setSelectedDate(d.value)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                      selectedDate === d.value
                        ? 'bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-600/10'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar size={14} className="mx-auto mb-1.5 opacity-80" />
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Select Time</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {times.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTime(t)}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                      selectedTime === t
                        ? 'bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-600/10'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Clock size={14} className="mx-auto mb-1.5 opacity-80" />
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Consultation Mode</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setConsultationType('Video')}
                  className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    consultationType === 'Video'
                      ? 'bg-teal-50 border-teal-500 text-teal-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Video size={18} /> Video Call
                </button>
                <button
                  type="button"
                  onClick={() => setConsultationType('Chat')}
                  className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    consultationType === 'Chat'
                      ? 'bg-teal-50 border-teal-500 text-teal-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <MessageCircle size={18} /> Text Chat
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedDate || !selectedTime}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-teal-600/10 disabled:opacity-50"
            >
              Confirm Appointment Booking
            </button>
          </form>
        </div>

        {/* Doctor Summary sidebar */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-2xl bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Clinician Details</h3>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{doc.name}</h4>
                <p className="text-xs text-teal-600 font-bold">{doc.specialty}</p>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 text-xs font-semibold text-slate-500 space-y-2">
              <div className="flex justify-between">
                <span>Fee</span>
                <span className="text-slate-800 font-extrabold">₹{doc.fee}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax & Service</span>
                <span className="text-slate-800 font-extrabold">₹120</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm">
                <span className="font-bold text-slate-700">Total</span>
                <span className="text-teal-600 font-extrabold">₹{doc.fee + 120}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
