import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOT_QUICK_PROMPTS, getMediBotReply } from '../utils/medibot';

export default function MediBotPage() {
  const { data } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 1,
      who: 'bot',
      text:
        "Hello! I'm MediBot, MediCare Haven's live-data Care Assistant.\n" +
        'I can answer questions about pending doses, missed doses, low-stock or expiring medicines, behaviour care summaries, and individual residents.\n\n' +
        'Safety rule: I never prescribe medicines or change dosages — only a qualified doctor can do that.',
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Main Chat Area */}
      <section className="xl:col-span-8 bg-white rounded-2xl border border-[#dce8e7] card-shadow flex flex-col h-[calc(100dvh-13rem)] min-h-[480px] overflow-hidden">
        <div
          className="px-5 py-4 text-white flex items-center gap-3 shrink-0"
          style={{ background: 'linear-gradient(125deg, #0e9594 0%, #1d6fb8 100%)' }}
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base">MediBot — Smart Care Assistant</h2>
            <p className="text-xs text-teal-100">Connected directly to live MediCare Haven records</p>
          </div>
        </div>

        <div className="px-4 py-2 bg-[#fef8eb] border-b border-[#f5e3be] flex items-center gap-2 text-xs text-[#8a5708] shrink-0">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            Safety guardrail active: MediBot politely refuses any request to prescribe or change doses.
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#f4f8f8]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                m.who === 'user'
                  ? 'ml-auto bg-[#1d6fb8] text-white rounded-br-sm shadow-xs'
                  : 'bg-white border border-[#dce8e7] text-[#17323b] rounded-bl-sm shadow-xs'
              }`}
            >
              {m.text}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3.5 bg-white border-t border-[#dce8e7] flex items-center gap-2.5 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask: Who has pending doses? Or: How is Krishna Murthy doing?"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#cfdfdf] text-sm text-[#17323b] focus:border-[#0e9594] outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </section>

      {/* Right Side Quick Prompts & Resident Shortcuts */}
      <aside className="xl:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
          <h3 className="font-display font-bold text-sm text-[#17323b] flex items-center gap-1.5 mb-3">
            <Sparkles className="w-4 h-4 text-[#0e9594]" />
            Try Asking MediBot
          </h3>
          <div className="space-y-2">
            {BOT_QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#dce8e7] bg-[#f7fbfb] hover:bg-[#e6f5f4] hover:border-[#0e9594]/50 text-xs font-semibold text-[#17323b] transition-colors cursor-pointer"
              >
                “{q}”
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#dce8e7] p-5 card-shadow">
          <h3 className="font-display font-bold text-sm text-[#17323b] mb-3">
            Check Resident Status
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.residents.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => sendMessage(`How is ${r.name} doing?`)}
                className="px-3 py-1.5 rounded-full bg-[#e6f0fa] hover:bg-[#d2e4f6] text-[#155894] text-xs font-semibold transition-colors cursor-pointer"
              >
                {r.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
