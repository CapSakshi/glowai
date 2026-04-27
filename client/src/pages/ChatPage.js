import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppShell from '../components/common/AppShell';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const SUGGESTIONS = [
  'What\'s the best routine for oily skin?',
  'How do I get rid of dark spots?',
  'Recommend a gentle cleanser for sensitive skin',
  'What ingredients should I avoid mixing?',
  'How do I build a beginner skincare routine?',
  'Is retinol safe for my skin type?',
];

function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '4px 0' }}>
      {[0, 1, 2].map(i => (
        <div key={i} className="typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </div>
  );
}

function Message({ msg, isLast }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'flex-start',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      animation: 'floatUp 0.3s ease',
      marginBottom: 16,
    }}>
      {!isUser && (
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, var(--rose), var(--sage))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0, marginTop: 2 }}>🌸</div>
      )}
      <div style={{
        maxWidth: '72%', padding: '12px 16px', borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser ? 'var(--rose)' : 'var(--surface)',
        color: isUser ? 'white' : 'var(--text)',
        border: isUser ? 'none' : '1px solid var(--border)',
        fontSize: 14, lineHeight: 1.65,
        boxShadow: 'var(--shadow-sm)',
      }}>
        {msg.isTyping ? <TypingDots /> : (
          <div className={isUser ? '' : 'prose'} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {msg.content}
          </div>
        )}
        {!msg.isTyping && (
          <div style={{ fontSize: 10, color: isUser ? 'rgba(255,255,255,0.6)' : 'var(--text-4)', marginTop: 6, textAlign: isUser ? 'right' : 'left' }}>
            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now'}
          </div>
        )}
      </div>
      {isUser && (
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0, marginTop: 2, fontWeight: 600, color: 'var(--text-2)' }}>👤</div>
      )}
    </div>
  );
}

export default function ChatPage() {
  const { sessionId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  // Load sessions list
  useEffect(() => {
    api.get('/chat/sessions').then(r => setSessions(r.data.sessions || [])).catch(() => {});
  }, []);

  // Load specific session
  useEffect(() => {
    if (sessionId) {
      setLoadingSession(true);
      api.get(`/chat/sessions/${sessionId}`)
        .then(r => { setActiveSession(r.data.session); setMessages(r.data.session.messages || []); })
        .catch(() => nav('/chat'))
        .finally(() => setLoadingSession(false));
    } else {
      setActiveSession(null);
      setMessages([]);
    }
  }, [sessionId, nav]);

  // Voice recognition setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SR();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.onresult = e => {
        setInput(prev => prev + e.results[0][0].transcript);
        setListening(false);
      };
      recognitionRef.current.onend = () => setListening(false);
    }
  }, []);

  const newSession = async () => {
    const res = await api.post('/chat/sessions', { title: 'New Conversation' });
    const s = res.data.session;
    setSessions(prev => [s, ...prev]);
    nav(`/chat/${s._id}`);
  };

  const send = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput('');

    let sid = activeSession?._id;
    if (!sid) {
      const res = await api.post('/chat/sessions', { title: text.substring(0, 50) });
      const s = res.data.session;
      setSessions(prev => [s, ...prev]);
      setActiveSession(s);
      sid = s._id;
      nav(`/chat/${s._id}`, { replace: true });
    }

    const userMsg = { role: 'user', content: text, timestamp: new Date() };
    const typingMsg = { role: 'assistant', content: '', isTyping: true, _id: 'typing' };
    setMessages(prev => [...prev, userMsg, typingMsg]);
    setSending(true);

    try {
      const res = await api.post(`/chat/sessions/${sid}/message`, { content: text });
      setMessages(prev => prev.filter(m => m._id !== 'typing').concat(res.data.message));
      setSessions(prev => prev.map(s => s._id === sid ? { ...s, updatedAt: new Date() } : s));
    } catch (e) {
      setMessages(prev => prev.filter(m => m._id !== 'typing').concat({
        role: 'assistant', content: '🌸 Sorry, I had trouble responding. Please try again.',
        timestamp: new Date()
      }));
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const deleteSession = async (sid, e) => {
    e.stopPropagation();
    await api.delete(`/chat/sessions/${sid}`);
    setSessions(prev => prev.filter(s => s._id !== sid));
    if (activeSession?._id === sid) { setActiveSession(null); setMessages([]); nav('/chat'); }
  };

  const toggleVoice = () => {
    if (!recognitionRef.current) return;
    if (listening) { recognitionRef.current.stop(); setListening(false); }
    else { recognitionRef.current.start(); setListening(true); }
  };

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <AppShell>
      <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

        {/* Sessions panel */}
        <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'var(--surface)', overflow: 'hidden' }} className="sessions-panel">
          <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--border)' }}>
            <button onClick={newSession} className="btn btn-primary" style={{ width: '100%', fontSize: 13, padding: '9px 14px' }}>
              + New Chat
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {sessions.length === 0 && (
              <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-4)', fontSize: 13 }}>No conversations yet</div>
            )}
            {sessions.map(s => (
              <div key={s._id}
                onClick={() => nav(`/chat/${s._id}`)}
                style={{
                  padding: '10px 10px', borderRadius: 'var(--radius)', cursor: 'pointer', marginBottom: 2,
                  background: activeSession?._id === s._id ? 'var(--rose-light)' : 'transparent',
                  display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'var(--transition)', position: 'relative'
                }}
                className="session-item"
              >
                <span style={{ fontSize: 14, flexShrink: 0 }}>💬</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: activeSession?._id === s._id ? 500 : 400, color: activeSession?._id === s._id ? 'var(--rose-dark)' : 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-4)', marginTop: 1 }}>{new Date(s.updatedAt).toLocaleDateString()}</div>
                </div>
                <button onClick={e => deleteSession(s._id, e)} style={{ opacity: 0, fontSize: 14, color: 'var(--text-4)', flexShrink: 0, padding: '2px', transition: 'var(--transition)' }} className="delete-btn">✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* Main chat area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Header */}
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--rose), var(--sage))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🌸</div>
            <div>
              <div style={{ fontWeight: 500, fontSize: 15 }}>GlowAI Skincare Expert</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Powered by AI · Always here for your skin</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--sage)', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Online</span>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px', background: 'var(--bg)' }}>
            {loadingSession ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
            ) : messages.length === 0 ? (
              <div style={{ textAlign: 'center', maxWidth: 500, margin: '40px auto' }}>
                <div style={{ fontSize: 52, marginBottom: 16 }}>🌸</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 300, marginBottom: 10 }}>How can I help your skin today?</h2>
                <p style={{ color: 'var(--text-3)', fontSize: 14, marginBottom: 28 }}>I'm your AI skincare expert. Ask me anything about skincare, routines, ingredients, or skin concerns.</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, textAlign: 'left' }}>
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => { setInput(s); inputRef.current?.focus(); }}
                      style={{ padding: '10px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, color: 'var(--text-2)', cursor: 'pointer', transition: 'var(--transition)', textAlign: 'left', lineHeight: 1.4 }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => <Message key={msg._id || i} msg={msg} isLast={i === messages.length - 1} />)}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input area */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', background: 'var(--surface)', flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '10px 14px', transition: 'var(--transition)' }}>
              <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                placeholder="Ask about your skin, ingredients, routines..."
                rows={1} style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none', resize: 'none',
                  fontSize: 14, color: 'var(--text)', lineHeight: 1.5, maxHeight: 120,
                  fontFamily: 'var(--font-body)',
                }}
                onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'; }}
              />
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                {recognitionRef.current && (
                  <button onClick={toggleVoice} title="Voice input"
                    style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, background: listening ? 'var(--rose)' : 'transparent', color: listening ? 'white' : 'var(--text-3)', transition: 'var(--transition)' }}>
                    🎤
                  </button>
                )}
                <button onClick={send} disabled={!input.trim() || sending}
                  style={{ width: 36, height: 36, borderRadius: '50%', background: input.trim() ? 'var(--rose)' : 'var(--bg-3)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, cursor: input.trim() ? 'pointer' : 'not-allowed', transition: 'var(--transition)' }}>
                  {sending ? <span className="spinner" style={{ width: 16, height: 16, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : '➤'}
                </button>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-4)', marginTop: 8 }}>
              GlowAI provides general skincare advice. For medical concerns, consult a dermatologist.
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .session-item:hover .delete-btn { opacity: 1 !important; }
        .session-item:hover { background: var(--bg-2) !important; }
        @media (max-width: 600px) { .sessions-panel { display: none; } }
      `}</style>
    </AppShell>
  );
}
