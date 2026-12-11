import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bot, X, Send, Maximize2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHealthContext } from '../context/HealthContext';
import {
  askGeminiHealthBot,
  createMessageId,
  createTimestamp,
  getConfiguredGeminiKey,
  getSuggestedQuestions,
  type BotMessage,
} from '../utils/aiAssistantEngine';

export default function FloatingAIBot() {
  const { isAuthenticated, user } = useAuth();
  const { assessmentData, predictionResults } = useHealthContext();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<BotMessage[]>(() => [
    {
      id: 'float-welcome',
      sender: 'ai',
      timestamp: createTimestamp(),
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! Need help understanding your health risks or vitals? Ask me a quick question.`,
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isOpen, isThinking]);

  if (!isAuthenticated || location.pathname === '/ai-assistant') {
    return null;
  }

  const suggestions = getSuggestedQuestions(predictionResults).slice(0, 3);
  const geminiConnected = Boolean(getConfiguredGeminiKey());

  const sendMessage = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || isThinking) return;

    const userMsg: BotMessage = {
      id: createMessageId('fu'),
      sender: 'user',
      content: text,
      timestamp: createTimestamp(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) {
      setInput('');
    }
    setIsThinking(true);

    try {
      const reply = await askGeminiHealthBot(text, messages, predictionResults, assessmentData);
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId('fa'),
          sender: 'ai',
          content: reply.content,
          isEmergency: reply.isEmergency,
          provider: reply.provider,
          timestamp: createTimestamp(),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="w-[340px] sm:w-[370px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-teal-700 to-teal-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot size={18} />
              <div>
                <p className="text-sm font-bold leading-tight">MindTrack AI Bot</p>
                <p className="text-[10px] text-teal-100">
                  {geminiConnected ? 'Powered by Gemini 2.5 Flash' : 'Mental & Clinical Health Assistant'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Link
                to="/ai-assistant"
                onClick={() => setIsOpen(false)}
                title="Open Full View & Gemini Settings"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              >
                <Maximize2 size={14} />
              </Link>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Bot"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={listRef} className="p-3.5 space-y-2.5 h-72 overflow-y-auto bg-slate-50">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-teal-600 text-white rounded-br-none'
                        : msg.isEmergency
                          ? 'bg-rose-50 text-rose-950 border border-rose-200 rounded-bl-none'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-2xs'
                    }`}
                  >
                    {msg.isEmergency && (
                      <span className="flex items-center gap-1 text-rose-700 font-bold text-[10px] uppercase mb-1">
                        <AlertTriangle size={11} /> Emergency Alert
                      </span>
                    )}
                    {msg.content}
                  </div>
                </div>
              );
            })}
            {isThinking && (
              <p className="text-[11px] font-semibold text-teal-700">Thinking...</p>
            )}
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isThinking}
                onClick={() => void sendMessage(q)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 disabled:opacity-50 text-slate-700 hover:text-teal-700 font-medium transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your results..."
              className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              aria-label="Send message"
              className="p-2 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open MindTrack AI Bot"
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold shadow-lg shadow-teal-600/30 transition-all cursor-pointer"
        >
          <Bot size={18} />
          <span>AI Bot</span>
        </button>
      )}
    </div>
  );
}
