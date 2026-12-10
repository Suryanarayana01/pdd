import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Send,
  AlertTriangle,
  Sparkles,
  Activity,
  RotateCcw,
  User,
  ShieldAlert,
} from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import { useAuth } from '../context/AuthContext';
import {
  createMessageId,
  createTimestamp,
  getSuggestedQuestions,
  processHealthQuestion,
  type BotMessage,
} from '../utils/aiAssistantEngine';

export default function AIAssistant() {
  const { assessmentData, predictionResults } = useHealthContext();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<BotMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'ai',
      timestamp: createTimestamp(),
      content: `Hello ${user?.name?.split(' ')[0] || 'there'}! I am your MediTrust AI Health Assistant. I can explain your Diabetes, Hypertension, and Heart Disease risk predictions, highlight your contributing factors, and share preventive lifestyle tips. How can I help today?`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const suggestions = getSuggestedQuestions(predictionResults);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages]);

  const handleSend = (questionText?: string) => {
    const text = (questionText ?? input).trim();
    if (!text) return;

    const userMsg: BotMessage = {
      id: createMessageId('user'),
      sender: 'user',
      content: text,
      timestamp: createTimestamp(),
    };

    const reply = processHealthQuestion(text, predictionResults, assessmentData);
    const botMsg: BotMessage = {
      id: createMessageId('ai'),
      sender: 'ai',
      content: reply.content,
      isEmergency: reply.isEmergency,
      timestamp: createTimestamp(),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!questionText) {
      setInput('');
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: createMessageId('welcome'),
        sender: 'ai',
        timestamp: createTimestamp(),
        content:
          'Chat cleared. Ask me anything about your overall predictions, specific disease risks, vital signs, or lifestyle habits.',
      },
    ]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-teal-600/20">
            <Bot size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              MediTrust AI Health Bot
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Patient-focused interactive assistant for prediction insights & preventive guidance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!predictionResults && (
            <Link
              to="/assessment"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <Activity size={14} /> Complete Assessment
            </Link>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw size={14} /> Reset Chat
          </button>
        </div>
      </div>

      {/* Educational Medical Disclaimer Banner */}
      <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 shadow-xs">
        <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <span>
          <strong>Educational Disclaimer:</strong> MediTrust AI Bot explains your assessment metrics and preventive wellness tips. It is not a substitute for professional medical diagnosis or emergency care.
        </span>
      </div>

      {/* Main Chat Container */}
      <div className="glass-card rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col bg-white">
        {/* Snapshot Context Strip */}
        {predictionResults && (
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Sparkles size={14} className="text-teal-600" />
              <span>Loaded Latest Assessment Context:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-bold">
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                Diabetes: {predictionResults.diabetes.riskPercentage}%
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                Hypertension: {predictionResults.hypertension.riskPercentage}%
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                Heart: {predictionResults.heartDisease.riskPercentage}%
              </span>
            </div>
          </div>
        )}

        {/* Messages Scroll Area */}
        <div
          ref={scrollRef}
          className="p-5 space-y-4 h-[430px] overflow-y-auto bg-slate-50/40"
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      msg.isEmergency
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : 'bg-teal-100 text-teal-700 border border-teal-200'
                    }`}
                  >
                    {msg.isEmergency ? <ShieldAlert size={16} /> : <Bot size={16} />}
                  </div>
                )}

                <div
                  className={`max-w-[82%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                    isUser
                      ? 'bg-teal-600 text-white rounded-br-sm'
                      : msg.isEmergency
                        ? 'bg-rose-50 text-rose-950 border border-rose-200 rounded-bl-sm'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                  }`}
                >
                  {msg.isEmergency && (
                    <div className="flex items-center gap-1.5 text-rose-700 font-extrabold text-[11px] uppercase tracking-wider mb-1">
                      <AlertTriangle size={13} /> Emergency Warning
                    </div>
                  )}
                  <p>{msg.content}</p>
                  <span
                    className={`block text-[10px] mt-1.5 ${
                      isUser ? 'text-teal-100 text-right' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0">
                    <User size={16} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Suggested Quick Prompts */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Quick Questions
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about diabetes, blood pressure, heart risk, BMI, or symptoms..."
            aria-label="Ask MediTrust AI Bot"
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Send size={16} />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
