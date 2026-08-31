import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Sparkles, AlertCircle } from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { useHealthContext } from '../../context/HealthContext';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export function AIAssistant() {
  const navigate = useNavigate();
  const { assessmentData, predictionResults } = useHealthContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Seed initial greeting
  useEffect(() => {
    let greeting = "Hello! I am your MediTrust AI Health Assistant. I can help explain your vitals or risk factors. What would you like to discuss today?";
    if (assessmentData) {
      greeting = `Hello! I see you completed a health check. Your resting heart rate is ${assessmentData.heartRate} bpm and blood pressure is ${assessmentData.bloodPressure} mmHg. How can I help you interpret these metrics today?`;
    }
    setMessages([
      {
        id: 'greet',
        sender: 'ai',
        text: greeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [assessmentData]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Generate response based on context
    setTimeout(() => {
      let reply = "I understand you're asking about that. Generally, maintaining active physical exercise and balanced nutrition supports metabolic stability. Please refer to a doctor for a clinical evaluation.";
      
      const query = userText.toLowerCase();
      if (query.includes('heart') || query.includes('bpm')) {
        if (assessmentData) {
          reply = `Your heart rate is currently ${assessmentData.heartRate} bpm. The standard resting range is 60 to 100 bpm. Since your frequency is ${assessmentData.exerciseFrequency}, this supports healthy conditioning.`;
        } else {
          reply = "Standard resting heart rate for adults ranges between 60 and 100 beats per minute. Regular cardiovascular exercise can help lower your resting rate over time.";
        }
      } else if (query.includes('pressure') || query.includes('bp')) {
        if (assessmentData) {
          reply = `Your blood pressure reading is ${assessmentData.bloodPressure} mmHg. Standard guidelines label readings under 120/80 mmHg as normal. Let me know if you would like me to explain systolic and diastolic values.`;
        } else {
          reply = "Normal blood pressure is typically below 120/80 mmHg. The top number (systolic) represents pressure during beats, and the bottom (diastolic) represents pressure between beats.";
        }
      } else if (query.includes('sugar') || query.includes('diabetes')) {
        if (predictionResults) {
          reply = `Your diabetes risk probability is calculated at ${predictionResults.diabetes.riskPercentage}%. Fasting blood sugar should ideally stay below 100 mg/dL. Try limiting complex carbohydrates and simple sugars.`;
        } else {
          reply = "Normal fasting blood sugar levels are generally under 100 mg/dL. Persistent levels above 126 mg/dL are typically classified as diabetic. Consult a GP to carry out an HbA1c test.";
        }
      }

      const aiMsg: Message = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    }, 1200);
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col relative">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <div className="flex items-center">
          <button 
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 mr-3 hover:bg-slate-50 transition-colors"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-sm font-bold text-brand-dark flex items-center">
              <Sparkles size={14} className="text-brand-teal mr-1" /> AI Health Assistant
            </h1>
            <span className="text-[9px] text-slate-400 font-semibold block leading-none">Powered by MediTrust LLM</span>
          </div>
        </div>
        <div className="w-10"></div>
      </div>

      {/* Advisory Banner */}
      <div className="bg-amber-50 border-b border-amber-100 px-6 py-2.5 flex items-start z-10">
        <AlertCircle size={14} className="text-amber-600 mr-2 mt-0.5 shrink-0" />
        <p className="text-[9px] text-amber-800 font-bold leading-normal">
          This AI chatbot is for informational support only and does not replace medical consultation.
        </p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 py-4 space-y-4 pb-28">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs font-semibold leading-relaxed ${
              m.sender === 'user'
                ? 'bg-brand-teal text-white rounded-br-none'
                : 'bg-white text-slate-700 rounded-bl-none border border-slate-150'
            }`}>
              <p>{m.text}</p>
              <span className={`text-[8px] mt-1.5 block text-right ${m.sender === 'user' ? 'text-teal-200' : 'text-slate-400'}`}>
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form 
        onSubmit={handleSend} 
        className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-150 p-4 pb-6 flex gap-3 items-center rounded-b-[2.5rem] z-20"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask a health question..."
          className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-teal/20"
        />
        <button
          type="submit"
          className="p-3 bg-brand-teal hover:bg-brand-tealLight text-white rounded-xl transition-all cursor-pointer shadow-md shadow-brand-teal/15 flex-shrink-0"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
