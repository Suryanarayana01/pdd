import { useParams, useNavigate } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';
import { useState } from 'react';

export default function VideoConsultationUI() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { doctors } = useHealthContext();

  const doc = doctors.find(d => d.id === id) || doctors[0];

  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  const handleEndCall = () => {
    navigate(`/consultation/summary/${doc.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="relative bg-slate-900 rounded-3xl overflow-hidden aspect-video shadow-2xl flex flex-col justify-between p-6">
        
        {/* Clinician Main Stream */}
        <div className="absolute inset-0 flex items-center justify-center">
          {!videoOff ? (
            <img 
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=1000&auto=format&fit=crop" 
              alt={doc.name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center text-slate-500 font-medium">
              <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-3">
                <VideoOff size={32} />
              </div>
              Camera Feed Closed
            </div>
          )}
        </div>

        {/* Patient Sub Stream (Picture-in-Picture) */}
        <div className="absolute top-6 right-6 w-32 md:w-48 aspect-video bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 shadow-lg">
          <img 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop" 
            alt="User" 
            className="w-full h-full object-cover"
          />
        </div>

        {/* Doctor Info Overlay */}
        <div className="relative z-10 bg-slate-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-white/5 self-start">
          <h4 className="text-xs font-bold text-white leading-none">{doc.name}</h4>
          <span className="text-[9px] text-teal-300 font-semibold mt-1 block">{doc.specialty}</span>
        </div>

        {/* Call Controls Bar */}
        <div className="relative z-10 bg-slate-950/60 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-2xl flex items-center justify-center gap-4 self-center max-w-xs shadow-2xl">
          <button 
            onClick={() => setMuted(!muted)}
            className={`p-3 rounded-full transition-all cursor-pointer ${
              muted ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {muted ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          
          <button 
            onClick={() => setVideoOff(!videoOff)}
            className={`p-3 rounded-full transition-all cursor-pointer ${
              videoOff ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {videoOff ? <VideoOff size={18} /> : <Video size={18} />}
          </button>

          <button 
            onClick={handleEndCall}
            className="p-3 bg-rose-600 hover:bg-rose-700 text-white rounded-full transition-all cursor-pointer shadow-md shadow-rose-600/30"
          >
            <PhoneOff size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
