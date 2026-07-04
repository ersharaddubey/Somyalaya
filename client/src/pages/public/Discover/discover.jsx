import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { ArrowRight, MessageSquare, Sparkles } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const Discover = () => {
  const [messages, setMessages] = useState([{
    id: 1,
    type: 'bot',
    text: "Hi! I'm your Interior Design expert. Ask me anything about concepts, materials, designers, or processes."
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const [suggestions, setSuggestions] = useState([]);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const fetchSuggestions = async (value) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSuggestLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/discover/suggest`, {
        params: { q: value },
        signal: controller.signal
      });

      let list = [];
      if (Array.isArray(res.data)) {
        list = res.data;
      } else if (Array.isArray(res.data?.suggestions)) {
        list = res.data.suggestions;
      } else if (Array.isArray(res.data?.data)) {
        list = res.data.data;
      } else if (Array.isArray(res.data?.results)) {
        list = res.data.results;
      }

      const normalized = list.map(item =>
        typeof item === 'string' ? item : (item.text || item.question || item.title || JSON.stringify(item))
      );

      setSuggestions(normalized);
    } catch (err) {
      if (axios.isCancel(err) || err.name === 'CanceledError') {
        return;
      }
      console.error('[Discover] Suggestion fetch error:', err?.response?.status, err?.response?.data || err.message);
      setSuggestions([]);
    } finally {
      setSuggestLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setSuggestions([]);
      if (abortRef.current) abortRef.current.abort();
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value.trim());
    }, 300);
  };

  const sendMessage = async textToSend => {
    const text = textToSend || input.trim();
    if (!text || loading) return;

    setInput('');
    setSuggestions([]);
    if (abortRef.current) abortRef.current.abort();

    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      text
    }]);
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/discover/ask`, {
        userQuestion: text
      });
      if (res.data.found) {
        const suffix = res.data.source === 'designer-faq' && res.data.designerName
          ? `\n\n👤 ${res.data.designerName} ke portfolio se`
          : res.data.explanation ? `\n\n📖 ${res.data.explanation}` : '';
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: 'bot',
          text: res.data.answer + suffix,
          isDesignerFaq: res.data.source === 'designer-faq',
          designerName: res.data.designerName,
          designerId: res.data.designerId,
          relatedQuestions: res.data.relatedQuestions || []
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: 'bot',
          text: res.data.message,
          isInfo: true
        }]);
      }
    } catch (err) {
      console.error('[Discover] ask error:', err?.response?.status, err?.response?.data || err.message);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: "⚠️ Server se connect nahi ho paya. Thodi der baad try karo.",
        isError: true
      }]);
    }
    setLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fixed inset-x-0 top-20 bottom-0 grid grid-cols-1 lg:grid-cols-12 bg-gradient-to-br from-(--color-bg-start) to-(--color-bg-end) text-white font-sans overflow-hidden z-40">

      {/* Unique Left Sidebar - Premium Asymmetric Space */}
      <aside className="hidden lg:flex lg:flex-col lg:col-span-2 h-full border-r border-white/10 bg-neutral-950/40 backdrop-blur-xl p-4 justify-between overflow-hidden">
        <div className="space-y-4 h-[90%] flex flex-col">
          <div className="flex items-center gap-2 px-1">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="text-xs font-semibold tracking-wider text-white/40 uppercase">Featured Spaces</span>
          </div>
          
          {/* Top Large Unique Card */}
          <div className="relative flex-1 group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80"
              alt="Luxury Space"
              className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end">
              <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full w-fit mb-1">Premium</span>
              <p className="text-xs font-medium text-white/80 line-clamp-1">Minimalist Living Spaces</p>
            </div>
          </div>

          {/* Bottom Sleek Card */}
          <div className="relative h-[35%] group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <img
              src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80"
              alt="Modern Aesthetic"
              className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex flex-col justify-end">
              <p className="text-[11px] font-medium text-white/70">Aesthetic Geometry</p>
            </div>
          </div>
        </div>

        <div className="text-[10px] text-white/20 text-center border-t border-white/5 pt-2">Powered by Premium Partners</div>
      </aside>

      {/* Central Chat Section */}
      <div className="col-span-1 lg:col-span-8 flex flex-col h-full overflow-hidden bg-gradient-to-b from-transparent to-black/20">
        <div className="p-6 border-b border-white/10 shrink-0 bg-(--color-glass-sidebar) backdrop-blur-xl flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white/90 tracking-wide">Interior Design Assistant</h1>
            <p className="text-sm text-white/50">Ask anything — concepts, materials, or structural processes</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[11px] font-medium text-emerald-400 tracking-wide">AI Expert Active</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] md:max-w-[70%] rounded-3xl px-6 py-4 text-[15px] leading-relaxed border ${
                msg.type === 'user'
                  ? 'bg-gradient-to-br from-indigo-600/70 to-violet-600/70 text-white rounded-tr-none border-violet-500/20 shadow-[0_4px_24px_rgba(99,102,241,0.15)]'
                  : msg.isInfo
                    ? 'bg-white/[0.08] border-white/10 text-white rounded-tl-none'
                    : 'bg-white/[0.04] border-white/5 text-white/90 rounded-tl-none'
              }`}>
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.isDesignerFaq && msg.designerName && (
                  <a href={`/designers/${msg.designerId}`} className="inline-block mt-4 text-xs font-medium text-indigo-400 hover:text-indigo-300 underline transition-colors">
                    View {msg.designerName} Profile →
                  </a>
                )}

                {msg.relatedQuestions && msg.relatedQuestions.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                    <p className="text-xs text-white/40 uppercase tracking-wide">Related</p>
                    {msg.relatedQuestions.map((rq, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(rq)}
                        className="block w-full text-left text-sm text-indigo-300 hover:text-indigo-200 transition-colors"
                      >
                        {rq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white/[0.04] border border-white/5 rounded-3xl px-6 py-4 rounded-tl-none flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        <div className="p-6 border-t border-white/10 bg-(--color-glass-sidebar) backdrop-blur-xl relative">
          {suggestions.length > 0 && (
            <div className="absolute left-6 right-6 bottom-[calc(100%-8px)] bg-neutral-900/95 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl z-50 max-h-60 overflow-y-auto">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="w-full text-left px-5 py-3.5 text-sm text-white/80 hover:bg-white/10 hover:text-white transition-colors border-b border-white/5 last:border-b-0"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {suggestLoading && suggestions.length === 0 && (
            <div className="absolute left-6 right-6 bottom-[calc(100%-8px)] bg-neutral-900/95 border border-white/10 rounded-2xl px-5 py-3 text-xs text-white/40 z-50">
              Searching...
            </div>
          )}

          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-2 focus-within:border-indigo-500/40 transition-all focus-within:bg-white/[0.05]">
            <div className="flex items-center gap-3 px-4">
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about interior design..."
                rows={1}
                className="flex-1 bg-transparent outline-none text-white placeholder-white/30 resize-none py-4 text-[15px]"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="bg-white text-(--color-bg-end) px-8 py-3 rounded-2xl font-semibold shadow-none border-none tracking-normal normal-case hover:bg-white/95 active:scale-100 shrink-0"
              >
                Send
              </button>
            </div>
          </div>
          <p className="text-center text-[10px] text-white/30 mt-3 tracking-wide">Enter to send • Shift + Enter for new line</p>
        </div>
      </div>

      {/* Unique Right Sidebar - Modern Trend Showcase */}
      <aside className="hidden lg:block lg:col-span-2 h-full border-l border-white/10 bg-neutral-950/40 backdrop-blur-xl p-4 overflow-hidden">
        <div className="space-y-4 h-[90%] flex flex-col justify-end">
          <div className="flex items-center gap-2 px-1">
            <MessageSquare className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-semibold tracking-wider text-white/40 uppercase">Hot Trends</span>
          </div>

          {/* Top Short Card */}
          <div className="relative h-[35%] group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <img
              src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80"
              alt="Trendy Design"
              className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex flex-col justify-end">
              <p className="text-[11px] font-medium text-white/70">Urban Classy Concepts</p>
            </div>
          </div>

          {/* Bottom Large Unique Card */}
          <div className="relative flex-1 group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <img
              src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80"
              alt="Elite Architecture"
              className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end">
              <span className="text-[10px] font-bold text-violet-400 tracking-widest uppercase bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full w-fit mb-1">Trending</span>
              <p className="text-xs font-medium text-white/80 line-clamp-1">Luxury Bedroom Aesthetics</p>
            </div>
          </div>
        </div>
      </aside>

      <style dangerouslySetInnerHTML={{
        __html: `
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `
      }} />
    </div>
  );
};

export default Discover;