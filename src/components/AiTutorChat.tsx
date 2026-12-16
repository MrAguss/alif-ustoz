import React, { useState } from 'react';
import { Send, KeyRound, Bot, Database } from 'lucide-react';
import { localRamTutorAnswer } from '../utils/ramSearch';

interface ChatMsg {
  role: 'user' | 'bot';
  text: string;
  source?: string;
}

interface AiTutorChatProps {
  statsContext: string;
}

const GROQ_KEY_STORAGE = 'alif_ustoz_groq_key';

export const AiTutorChat: React.FC<AiTutorChatProps> = ({ statsContext }) => {
  const [apiKey, setApiKey] = useState<string>(
    () => localStorage.getItem(GROQ_KEY_STORAGE) || ''
  );
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'bot',
      text: "Assalomu alaykum! Men sizning Alif Ustoz yordamchingizman. Istalgan harf yozilishi, maxraji yoki qoidasi haqida so'rang.\n\nGroq API kalitingizni kiritsangiz, javoblarni o'rganib bazaga saqlab boraman; limit tugaganda ham mahalliy RAM bazam ishlayveradi.",
      source: 'ram-knowledge',
    },
  ]);

  const handleSaveKey = (val: string) => {
    setApiKey(val);
    localStorage.setItem(GROQ_KEY_STORAGE, val.trim());
  };

  const sendQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, apiKey, statsContext }),
      });
      if (!res.ok) throw new Error('Proxy offline');
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: data.answer, source: data.source },
      ]);
    } catch {
      // Pure browser RAM fallback if proxy isn't running
      const ans = localRamTutorAnswer(q);
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: ans, source: 'ram-browser' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="card chat-panel">
      <div className="card-header" style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bot size={19} color="var(--bg-emerald)" />
          <h3 className="card-title">Shaxsiy AI Ustoz</h3>
        </div>
        <button
          className="btn"
          style={{ padding: '5px 9px', fontSize: 12 }}
          onClick={() => setShowKeyBox((s) => !s)}
          title="Groq API kalitini sozlash"
        >
          <KeyRound size={14} /> {apiKey ? 'Groq ✓' : 'API Key'}
        </button>
      </div>

      {showKeyBox && (
        <div
          style={{
            background: 'var(--bg-muted)',
            padding: 10,
            borderRadius: 10,
            marginBottom: 10,
            fontSize: 12,
          }}
        >
          <div style={{ marginBottom: 6, fontWeight: 600 }}>
            Bepul Groq API kaliti (console.groq.com):
          </div>
          <input
            type="password"
            className="input-field"
            placeholder="gsk_..."
            value={apiKey}
            onChange={(e) => handleSaveKey(e.target.value)}
          />
          <div style={{ marginTop: 5, color: 'var(--text-secondary)' }}>
            Kalit faqat brauzeringizda saqlanadi. Limit tugasa, RAM ustoz avtomatik ishga tushadi.
          </div>
        </div>
      )}

      <div className="chat-messages">
        {messages.map((m, idx) => (
          <div key={idx} className={`chat-bubble ${m.role}`}>
            <div>{m.text}</div>
            {m.source && (
              <div
                style={{
                  fontSize: 10.5,
                  opacity: 0.65,
                  marginTop: 5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Database size={10} />
                {m.source === 'groq-api'
                  ? 'Groq AI (bazaga saqlandi)'
                  : m.source === 'learned-cache'
                  ? "O'rganilgan RAM kesh"
                  : 'Mahalliy RAM Ustoz'}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble bot" style={{ opacity: 0.7 }}>
            Ustoz o‘ylamoqda...
          </div>
        )}
      </div>

      <form onSubmit={sendQuestion} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <input
          className="input-field"
          placeholder="Masalan: Ayn harfi qanday aytiladi?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          <Send size={15} />
        </button>
      </form>
    </aside>
  );
};
