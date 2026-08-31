import React from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MessageSquare } from
'lucide-react';
export function VideoConsultationUI() {
  return (
    <div className="w-full h-full bg-slate-900 flex flex-col relative overflow-hidden rounded-[2.5rem]">
      {/* Main Video (Doctor) */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=800"
          alt="Doctor Video"
          className="w-full h-full object-cover" />
        
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80"></div>
      </div>

      {/* Header Overlay */}
      <div className="relative z-10 px-6 pt-14 flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-lg drop-shadow-md">
            Dr. Anika Verma
          </h2>
          <p className="text-white/80 text-xs font-medium flex items-center">
            <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse mr-2"></span>{' '}
            12:45
          </p>
        </div>
        <button className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10">
          <MessageSquare size={18} />
        </button>
      </div>

      {/* Self Video Thumbnail */}
      <div className="absolute bottom-32 right-6 w-28 h-40 bg-slate-800 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl z-10">
        <img
          src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400"
          alt="Self Video"
          className="w-full h-full object-cover" />
        
      </div>

      {/* Controls Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-8 flex justify-center items-center space-x-6 z-10">
        <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:bg-white/20 transition-colors">
          <Mic size={20} />
        </button>

        <button className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center text-white shadow-[0_0_20px_rgba(244,63,94,0.5)] hover:bg-rose-600 transition-colors">
          <PhoneOff size={24} />
        </button>

        <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:bg-white/20 transition-colors">
          <Video size={20} />
        </button>
      </div>
    </div>);

}