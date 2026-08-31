import { useState } from 'react';
import { useHealthContext } from '../../context/HealthContext';
import { Link } from 'react-router-dom';
import { Search, Star, Video, MessageCircle } from 'lucide-react';

export default function OnlineDoctorsList() {
  const { doctors } = useHealthContext();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Neurology', 'Cardiology', 'General'];

  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(search.toLowerCase()) || 
                          doc.specialty.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCategory === 'All' || 
                       (activeCategory === 'Neurology' && doc.specialty === 'Neurologist') ||
                       (activeCategory === 'Cardiology' && doc.specialty === 'Cardiologist') ||
                       (activeCategory === 'General' && doc.specialty === 'General Physician');
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Find a Doctor</h1>
          <p className="text-slate-600 mt-1">Consult with verified, high-quality medical practitioners online.</p>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="glass-card p-6 rounded-2xl mb-8 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-grow w-full">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search doctors by name or specialty..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium"
          />
        </div>

        {/* Categories Selector */}
        <div className="flex space-x-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                activeCategory === cat
                  ? 'bg-teal-600 border-teal-600 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map(doc => (
          <div key={doc.id} className="glass-card p-6 rounded-2xl flex flex-col hover:-translate-y-1 transition-all duration-300">
            <div className="flex items-start gap-4 mb-6">
              <div className="relative w-16 h-16 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0 border border-slate-100">
                <img
                  src={doc.avatar}
                  alt={doc.name}
                  className="w-full h-full object-cover"
                />
                {doc.online && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full ring-1 ring-emerald-500/10"></span>
                )}
              </div>
              <div>
                <Link to={`/consultation/doctor/${doc.id}`} className="font-extrabold text-slate-900 text-lg hover:text-teal-600 transition-colors block">
                  {doc.name}
                </Link>
                <p className="text-sm text-teal-600 font-bold mt-0.5">{doc.specialty}</p>
                <div className="flex items-center text-xs text-slate-400 mt-2 gap-2 font-medium">
                  <span className="flex items-center text-amber-500 font-bold">
                    <Star size={14} className="fill-amber-500 mr-0.5" /> {doc.rating}
                  </span>
                  <span>({doc.reviews} reviews)</span>
                  <span>•</span>
                  <span>{doc.experience}</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 font-medium leading-relaxed mb-6 flex-grow line-clamp-2">
              {doc.bio}
            </p>

            <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-4 mt-auto">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Cons. Fee</span>
                <span className="text-base font-extrabold text-slate-900">₹{doc.fee}</span>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/consultation/chat/${doc.id}`}
                  className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-200/50"
                >
                  <MessageCircle size={14} /> Chat
                </Link>
                <Link
                  to={`/consultation/book/${doc.id}`}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-teal-600/10 hover:shadow-teal-600/20"
                >
                  <Video size={14} /> Book Video
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
