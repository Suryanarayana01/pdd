import { Link, useParams } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { ArrowLeft, Star, ShieldCheck, Award, Calendar } from 'lucide-react';

export default function DoctorDetailsRatings() {
  const { id } = useParams();
  const { doctors } = useHealthContext();

  const doc = doctors.find(d => d.id === id);

  if (!doc) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Clinician Not Found</h2>
        <Link to="/consultation/doctors" className="text-teal-600 font-bold hover:underline mt-4 inline-block">Return to Doctors List</Link>
      </div>
    );
  }

  const reviews = [
    { name: 'Rohan Mehta', rating: 5, date: '1 week ago', text: 'Dr. Verma was extremely understanding and patient. She answered all my questions regarding my migraine symptoms and explained the treatment process step-by-step.' },
    { name: 'Kiran Desai', rating: 4, date: '2 weeks ago', text: 'Highly knowledgeable cardiologist. Excellent advice on hypertension control and lifestyle changes.' },
    { name: 'Meera Sen', rating: 5, date: '1 month ago', text: 'Very satisfied with the video consultation. Quick prescription upload and great bedside manner!' }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link to="/consultation/doctors" className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-slate-600 transition-colors shadow-sm inline-flex items-center gap-2">
          <ArrowLeft size={18} /> <span className="text-xs font-bold pr-2">All Doctors</span>
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Clinician Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-2xl text-center">
            <div className="w-24 h-24 bg-slate-100 rounded-3xl overflow-hidden mx-auto border-2 border-teal-500/20 mb-4">
              <img
                src={doc.avatar}
                alt={doc.name}
                className="w-full h-full object-cover"
              />
            </div>
            <h2 className="text-xl font-extrabold text-slate-950">{doc.name}</h2>
            <p className="text-sm text-teal-600 font-bold mt-1">{doc.specialty}</p>

            <div className="flex items-center justify-center gap-1 text-sm font-bold text-slate-800 mt-4">
              <Star size={16} className="fill-amber-500 text-amber-500" /> {doc.rating}
              <span className="text-xs text-slate-400 font-medium">({doc.reviews} reviews)</span>
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 grid grid-cols-2 gap-4 text-xs font-semibold text-slate-500">
              <div className="border-r border-slate-100">
                <span className="text-slate-400 block mb-0.5">Experience</span>
                <span className="text-slate-800 text-sm font-extrabold">{doc.experience}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Fee</span>
                <span className="text-slate-800 text-sm font-extrabold">₹{doc.fee}</span>
              </div>
            </div>

            <Link
              to={`/consultation/book/${doc.id}`}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 mt-6 transition-all cursor-pointer shadow-md shadow-teal-600/10"
            >
              <Calendar size={16} /> Book Appointment
            </Link>
          </div>
        </div>

        {/* Bio, Achievements and Reviews */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-8 rounded-2xl">
            <h3 className="text-lg font-bold text-slate-950 mb-4">About Doctor</h3>
            <p className="text-sm text-slate-600 leading-relaxed font-medium mb-6">
              {doc.bio}
            </p>

            <h3 className="text-base font-bold text-slate-950 mb-4">Certifications & Specialties</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 shrink-0">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Certified Practitioner</h4>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Registered with Medical Council of India.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 shrink-0">
                  <Award size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Top Specialist</h4>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Voted top medical AI collaborator for digital care.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback & Reviews */}
          <div className="glass-card p-8 rounded-2xl">
            <h3 className="text-lg font-bold text-slate-950 mb-6 flex items-center justify-between">
              Patient Feedback
              <span className="text-xs font-bold text-teal-600 bg-teal-50 border border-teal-100 px-2.5 py-0.5 rounded-full">{doc.reviews} Verified Reviews</span>
            </h3>

            <div className="space-y-6">
              {reviews.map((rev, idx) => (
                <div key={idx} className="border-b border-slate-100 last:border-none pb-6 last:pb-0 space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{rev.name}</h4>
                      <span className="text-[10px] text-slate-400 font-medium">{rev.date}</span>
                    </div>
                    <div className="flex text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={14} className="fill-amber-500" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {rev.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
