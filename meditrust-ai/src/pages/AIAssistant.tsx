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
  KeyRound,
  Check,
  X,
} from 'lucide-react';
import { useHealthContext } from '../context/HealthContext';
import { useAuth } from '../context/AuthContext';
import { getAllDiseaseEntries } from '../utils/mockAIEngine';
import {
  askGeminiHealthBot,
  createMessageId,
  createTimestamp,
  getConfiguredGeminiKey,
  getSuggestedQuestions,
  saveGeminiApiKey,
  type BotMessage,
} from '../utils/aiAssistantEngine';

export default function AIAssistant() {
  const { assessmentData, predictionResults } = useHealthContext();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [hasGeminiKey, setHasGeminiKey] = useState(() => Boolean(getConfiguredGeminiKey()));
  const [keyDraft, setKeyDraft] = useState(() => getConfiguredGeminiKey());

  const [messages, setMessages] = useState<BotMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'ai',
      provider: getConfiguredGeminiKey() ? 'gemini' : 'clinical-engine',
      timestamp: createTimestamp(),
      content: `Hello ${user?.name?.split(' ')[0] || 'there'}! I am your MindTrack AI Health & Mental Wellness Assistant powered by Gemini with local clinical fallback. Ask me about your mood, stress, sleep, 6 physical risk profiles, contributing factors, or preventive steps.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const suggestions = getSuggestedQuestions(predictionResults);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isThinking]);

  const handleSend = async (questionText?: string) => {
    const text = (questionText ?? input).trim();
    if (!text || isThinking) return;

    const userMsg: BotMessage = {
      id: createMessageId('user'),
      sender: 'user',
      content: text,
      timestamp: createTimestamp(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!questionText) {
      setInput('');
    }
    setIsThinking(true);

    try {
      const reply = await askGeminiHealthBot(text, messages, predictionResults, assessmentData);
      const botMsg: BotMessage = {
        id: createMessageId('ai'),
        sender: 'ai',
        content: reply.content,
        isEmergency: reply.isEmergency,
        provider: reply.provider,
        timestamp: createTimestamp(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveGeminiApiKey(keyDraft);
    const active = Boolean(getConfiguredGeminiKey());
    setHasGeminiKey(active);
    setShowKeyConfig(false);
  };

  const handleReset = () => {
    setMessages([
      {
        id: createMessageId('welcome'),
        sender: 'ai',
        provider: hasGeminiKey ? 'gemini' : 'clinical-engine',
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
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                MindTrack AI Health Bot
              </h1>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  hasGeminiKey
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {hasGeminiKey ? 'Gemini AI Connected' : 'Clinical Fallback (Add Gemini Key)'}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Gemini-enabled interactive assistant for prediction insights & preventive guidance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowKeyConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            <KeyRound size={14} className="text-teal-600" />
            {hasGeminiKey ? 'Gemini Key Set' : 'Connect Gemini Key'}
          </button>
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

      {/* Optional Runtime Gemini API Key Panel */}
      {showKeyConfig && (
        <form
          onSubmit={handleSaveKey}
          className="mb-5 p-4 rounded-2xl bg-white border border-teal-200 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-800 mb-1">
              Google Gemini API Key (stored locally in your browser only)
            </label>
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Paste AIza... key from Google AI Studio (leave blank to clear)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
            >
              <Check size={14} /> Save Key
            </button>
            <button
              type="button"
              onClick={() => setShowKeyConfig(false)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <X size={14} /> Close
            </button>
          </div>
        </form>
      )}

      {/* Educational Medical Disclaimer Banner */}
      <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 shadow-xs">
        <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <span>
          <strong>Educational Disclaimer:</strong> MindTrack AI Bot explains your mental wellness, behavioral patterns, and assessment metrics. It is not a substitute for professional medical or psychiatric diagnosis or emergency care.
        </span>
      </div>

      {/* Main Chat Container */}
      <div className="glass-card rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col bg-white">
        {predictionResults && (
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Sparkles size={14} className="text-teal-600" />
              <span>Loaded Latest Assessment Context:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-bold">
              {getAllDiseaseEntries(predictionResults, assessmentData).map((d) => (
                <span key={d.key} className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                  {d.shortTitle}: {d.prediction.riskPercentage}%
                </span>
              ))}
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
                  <div className="flex items-center justify-between gap-3 mt-1.5">
                    {!isUser && msg.provider === 'gemini' && (
                      <span className="text-[10px] font-bold text-teal-600">Gemini 2.5 Flash</span>
                    )}
                    <span
                      className={`text-[10px] ml-auto ${
                        isUser ? 'text-teal-100' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0">
                    <User size={16} />
                  </div>
                )}
              </div>
            );
          })}

          {isThinking && (
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 px-2">
              <div className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
              <span>MindTrack AI is analyzing your question...</span>
            </div>
          )}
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
                disabled={isThinking}
                onClick={() => void handleSend(q)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-white hover:bg-teal-50 disabled:opacity-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 transition-colors cursor-pointer"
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
            void handleSend();
          }}
          className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Gemini about stress, mood, sleep, diabetes, heart risk, or vitals..."
            aria-label="Ask MindTrack AI Bot"
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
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
