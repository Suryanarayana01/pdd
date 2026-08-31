import { Link, useParams } from 'react-router-dom';
import { useHealthContext } from '../../context/HealthContext';
import { ArrowLeft, Send, Video } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

export default function ChatConsultation() {
  const { id } = useParams();
  const { doctors, chatMessages, sendChatMessage } = useHealthContext();
  
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const doc = doctors.find(d => d.id === id) || doctors[0]; // fallback to first doctor

  const consultationId = `chat_${doc.id}`;
  const messages = chatMessages.filter(m => m.consultationId === consultationId);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Seed initial welcome message if none exist
  useEffect(() => {
    if (messages.length === 0) {
      sendChatMessage(consultationId, 'doctor', `Hello! I am ${doc.name}. I've received your AI prediction report for review. Could you describe when your symptoms started?`);
    }
  }, []);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    sendChatMessage(consultationId, 'patient', textToSend);
    setInputText('');

    // Trigger mock doctor reply
    setTimeout(() => {
      let reply = "Thank you for sharing that. Based on your symptoms, we'll keep monitoring. I will issue a recommendation and upload your prescription summary shortly.";
      if (textToSend.toLowerCase().includes('headache') || textToSend.toLowerCase().includes('pain')) {
        reply = "Severe throbbing is characteristic of Migraine. Avoid bright lights and rest in a quiet, dark room. I am writing down a recommendation for Sumatriptan 50mg.";
      } else if (textToSend.toLowerCase().includes('heart') || textToSend.toLowerCase().includes('chest')) {
        reply = "Chest tightness should be closely monitored. Please make sure to check your blood pressure and report back. I'll document this in your notes.";
      }
      sendChatMessage(consultationId, 'doctor', reply);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Panel */}
      <div className="glass-card rounded-2xl p-4 flex items-center justify-between border-b border-slate-100 mb-6">
        <div className="flex items-center gap-3">
          <Link to="/consultation/doctors" className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div className="w-10 h-10 bg-slate-100 rounded-xl overflow-hidden">
            <img src={doc.avatar} alt={doc.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">{doc.name}</h3>
            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Online
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link to={`/consultation/video/${doc.id}`} className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors">
            <Video size={18} />
          </Link>
        </div>
      </div>

      {/* Messages Box */}
      <div className="glass-card rounded-3xl p-6 h-[400px] flex flex-col justify-between">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map(m => (
            <div key={m.id} className={`flex ${m.sender === 'patient' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-md rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed ${
                m.sender === 'patient'
                  ? 'bg-teal-600 text-white rounded-br-none'
                  : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200/50'
              }`}>
                <p>{m.text}</p>
                <span className={`text-[8px] mt-1 block text-right ${m.sender === 'patient' ? 'text-teal-200' : 'text-slate-400'}`}>
                  {m.timestamp}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="border-t border-slate-150 pt-4 flex gap-3 items-center mt-4">
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="Type a message to discuss your symptoms..."
            className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500/20 font-medium"
          />
          <button
            type="submit"
            className="p-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl transition-all cursor-pointer shadow-md shadow-teal-600/10 flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
