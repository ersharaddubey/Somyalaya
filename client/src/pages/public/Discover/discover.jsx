import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { ArrowRight, MessageSquare, Sparkles } from 'lucide-react';

const Discover = () => {
  const [messages, setMessages] = useState([{
    id: 1,
    type: 'bot',
    text: "Hi! I'm your Interior Design expert. Ask me anything about concepts, materials, designers, or processes."
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarItems, setSidebarItems] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages]);

  useEffect(() => {
    const fetchSidebarQuestions = async () => {
      try {
        const [discoverRes, designerRes] = await Promise.allSettled([
          axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/admin/discover/all`), 
          axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/public/portfolio-faqs`)
        ]);
        const items = [];
        if (discoverRes.status === 'fulfilled') {
          discoverRes.value.data.filter(q => q.answer && q.answer !== 'PENDING').forEach(q => items.push({
            question: q.questionText,
            source: 'discover',
            label: null
          }));
        }
        if (designerRes.status === 'fulfilled') {
          designerRes.value.data.forEach(portfolio => {
            (portfolio.faqs || []).filter(f => f.isApproved).forEach(faq => items.push({
              question: faq.question,
              source: 'designer',
              label: portfolio.designerName
            }));
          });
        }
        setSidebarItems(items);
      } catch (err) {
        console.error('Questions fetch error:', err);
      }
    };
    fetchSidebarQuestions();
  }, []);

  const sendMessage = async textToSend => {
    const text = textToSend || input.trim();
    if (!text || loading) return;
    if (!textToSend) setInput('');
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      text
    }]);
    setLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/discover/ask`, {
        userQuestion: text
      });
      if (res.data.found) {
        const suffix = res.data.source === 'designer-faq' && res.data.designerName ? `\n\n👤 ${res.data.designerName} ke portfolio se` : res.data.explanation ? `\n\n📖 ${res.data.explanation}` : '';
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: 'bot',
          text: res.data.answer + suffix,
          isDesignerFaq: res.data.source === 'designer-faq',
          designerName: res.data.designerName,
          designerId: res.data.designerId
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

  const discoverItems = sidebarItems.filter(i => i.source === 'discover');
  const designerItems = sidebarItems.filter(i => i.source === 'designer');

  return (
    <div className="fixed inset-x-0 top-20 bottom-0 flex bg-gradient-to-br from-(--color-bg-start) to-(--color-bg-end) text-white font-sans overflow-hidden z-40">
      
      {/* Sidebar - Tailwind v4 Glass Theme */}
      <div className="hidden lg:flex w-[26%] flex-col h-full border-r border-white/10 shrink-0 overflow-hidden bg-(--color-glass-sidebar) backdrop-blur-xl">
        <div className="flex-1 overflow-y-auto p-5 space-y-8 no-scrollbar">
          {sidebarItems.length === 0 ? (
            <p className="text-xs text-white/40 text-center mt-12">Loading questions...</p>
          ) : (
            <>
              {discoverItems.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3 flex items-center gap-2">
                    <MessageSquare size={14} /> FAQ
                  </p>
                  <div className="space-y-2">
                    {discoverItems.map((item, index) => (
                      <button 
                        key={`discover-${index}`} 
                        onClick={() => sendMessage(item.question)} 
                        disabled={loading} 
                        className="w-full text-left p-4 rounded-2xl bg-white/[0.03] border border-white/5 transition-all flex justify-between items-start gap-3 text-white/80 font-normal normal-case tracking-normal hover:bg-white/[0.08] hover:text-(--color-bg-start) hover:border-white/20 active:scale-100 group"
                      >
                        <span className="text-sm leading-relaxed text-left group-hover:text-white transition-colors">{item.question}</span>
                        <ArrowRight size={15} className="text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all mt-0.5 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {designerItems.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3 flex items-center gap-2">
                    <Sparkles size={14} /> DESIGNER COLLECTION
                  </p>
                  <div className="space-y-2">
                    {designerItems.map((item, index) => (
                      <button 
                        key={`designer-${index}`} 
                        onClick={() => sendMessage(item.question)} 
                        disabled={loading} 
                        className="w-full text-left p-4 rounded-2xl bg-white/[0.03] border border-white/5 transition-all flex justify-between items-start gap-3 text-white/80 font-normal normal-case tracking-normal hover:bg-white/[0.08] hover:text-(--color-bg-start) hover:border-white/20 active:scale-100 group"
                      >
                        <div className="flex-1">
                          <span className="text-sm leading-relaxed text-left group-hover:text-white transition-colors">{item.question}</span>
                          {item.label && <span className="text-xs text-white/40 mt-1 block font-light">👤 {item.label}</span>}
                        </div>
                        <ArrowRight size={15} className="text-white/30 group-hover:text-white group-hover:translate-x-0.5 transition-all mt-1 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-gradient-to-b from-transparent to-black/20">
        <div className="p-6 border-b border-white/10 shrink-0 bg-(--color-glass-sidebar) backdrop-blur-xl">
          <h1 className="text-xl font-semibold text-white/90">Interior Design Assistant</h1>
          <p className="text-sm text-white/50">Ask anything — concepts, materials, or structural processes</p>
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

        {/* Chat Input */}
        <div className="p-6 border-t border-white/10 bg-(--color-glass-sidebar) backdrop-blur-xl">
          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-2 focus-within:border-indigo-500/40 transition-all focus-within:bg-white/[0.05]">
            <div className="flex items-center gap-3 px-4">
              <textarea 
                ref={inputRef} 
                value={input} 
                onChange={e => setInput(e.target.value)} 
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