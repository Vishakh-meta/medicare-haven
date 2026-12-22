import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BOT_QUICK_PROMPTS, getMediBotReply } from '../../utils/medibot';

export default function MediBotWidget() {
  const { data, chatOpen, setChatOpen, activeView } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 1,
      who: 'bot',
      text: "Hello! I'm MediBot, your MediCare Haven Assistant. Ask me about pending doses, missed doses, low stock, expiring medicines, or any resident. (I never prescribe or change medication.)",
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatOpen]);

  // Hide floating button when user is already on the full MediBot page
  if (activeView === 'medibot') return null;

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = getMediBotReply(clean, data);
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), who: 'user', text: clean },
      { id: Date.now() + 1, who: 'bot', text: reply },
    ]);
    setInput('');
  };

  return (
    <>
      <button
        id="medibot-fab"
        type="button"
        onClick={() => setChatOpen((o) => !o)}
        aria-label={chatOpen ? 'Close MediBot assistant' : 'Open MediBot assistant'}
        className="fixed right-5 bottom-20 lg:bottom-6 z-40 w-14 h-14 rounded-full text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer no-print"
        style={{
          background: 'linear-gradient(135deg, #0e9594 0%, #1d6fb8 100%)',
        }}
      >
        {chatOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
        {!chatOpen && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-[#2e9e62] border-2 border-white" />
        )}
      </button>

      {chatOpen && (
        <section
          id="medibot-panel"
          aria-label="MediBot chat panel"
          className="fixed right-4 sm:right-5 bottom-36 lg:bottom-24 z-40 w-[calc(100vw-2rem)] sm:w-96 h-[500px] max-h-[68dvh] bg-white rounded-2xl border border-[#dce8e7] shadow-2xl flex flex-col overflow-hidden animate-pop-in no-print"
        >
          <div
            className="px-4 py-3.5 text-white flex items-center gap-3 shrink-0"
            style={{ background: 'linear-gradient(120deg, #0e9594 0%, #1d6fb8 100%)' }}
          >
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-sm">MediBot Assistant</div>
              <div className="text-[11px] text-teal-100">Live data · Never prescribes</div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close MediBot"
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 py-1.5 bg-[#fef8eb] border-b border-[#f5e3be] flex items-center gap-1.5 text-[11px] text-[#8a5708] shrink-0">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Read-only helper. Only a doctor can change medication.</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#f4f8f8]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                  m.who === 'user'
                    ? 'ml-auto bg-[#1d6fb8] text-white rounded-br-sm'
                    : 'bg-white border border-[#dce8e7] text-[#17323b] rounded-bl-sm shadow-xs'
                }`}
              >
                {m.text}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="px-3 pt-2 pb-1 flex flex-wrap gap-1.5 bg-white border-t border-[#e8f0ef] shrink-0">
            {BOT_QUICK_PROMPTS.slice(0, 4).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendMessage(p)}
                className="px-2.5 py-1 rounded-full border border-[#0e9594]/40 bg-[#f4fbfa] hover:bg-[#e6f5f4] text-[#0b7877] text-[11px] font-semibold transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 bg-white flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask MediBot…"
              className="flex-1 px-3 py-2 rounded-xl border border-[#cfdfdf] text-xs sm:text-sm text-[#17323b] focus:border-[#0e9594] outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-9 h-9 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
