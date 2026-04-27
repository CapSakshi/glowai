import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const petals = ['🌸', '🌿', '✨', '🌺', '🍃', '💮'];

function FloatingPetal({ emoji, style }) {
  return <div style={{ position: 'absolute', fontSize: 20, opacity: 0.15, pointerEvents: 'none', ...style }}>{emoji}</div>;
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setErr(''); setLoading(true);
    try { const u = await login(form.email, form.password); nav(u.onboardingComplete ? '/dashboard' : '/onboarding'); }
    catch (e) { setErr(e.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return <AuthShell title="Welcome back" sub="Sign in to your skincare journey" err={err} onSubmit={submit} btnLabel="Sign In" loading={loading} footer={<>Don't have an account? <Link to="/signup" style={{ color: 'var(--rose)', fontWeight: 500 }}>Create one</Link></>}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Field label="Email" name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" />
      <Field label="Password" name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" />
    </div>
  </AuthShell>;
}

export function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const nav = useNavigate();

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setErr('');
    if (form.password !== form.confirm) return setErr('Passwords do not match');
    if (form.password.length < 6) return setErr('Password must be at least 6 characters');
    setLoading(true);
    try { await signup(form.name, form.email, form.password); nav('/onboarding'); }
    catch (e) { setErr(e.response?.data?.message || 'Signup failed'); }
    finally { setLoading(false); }
  };

  return <AuthShell title="Begin your journey" sub="Create your free GlowAI account" err={err} onSubmit={submit} btnLabel="Create Account" loading={loading} footer={<>Already have an account? <Link to="/login" style={{ color: 'var(--rose)', fontWeight: 500 }}>Sign in</Link></>}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Field label="Full Name" name="name" type="text" value={form.name} onChange={handle} placeholder="Your name" />
      <Field label="Email" name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" />
      <Field label="Password" name="password" type="password" value={form.password} onChange={handle} placeholder="Min. 6 characters" />
      <Field label="Confirm Password" name="confirm" type="password" value={form.confirm} onChange={handle} placeholder="Repeat password" />
    </div>
  </AuthShell>;
}

function Field({ label, ...props }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</label>
      <input className="input" {...props} required />
    </div>
  );
}

function AuthShell({ title, sub, err, onSubmit, btnLabel, loading, footer, children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      {/* Decorative side */}
      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 60px', background: 'var(--blush)', position: 'relative', overflow: 'hidden' }} className="auth-deco">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(196,133,106,0.12) 0%, transparent 60%), radial-gradient(circle at 70% 80%, rgba(122,158,138,0.1) 0%, transparent 50%)' }} />
        {[{ e: '🌸', s: { top: '15%', left: '20%', fontSize: 40, opacity: 0.2 } }, { e: '🌿', s: { top: '60%', left: '10%', fontSize: 32, opacity: 0.15 } }, { e: '✨', s: { top: '30%', right: '20%', fontSize: 28, opacity: 0.2 } }, { e: '🌺', s: { bottom: '20%', right: '15%', fontSize: 36, opacity: 0.18 } }].map((p, i) => <FloatingPetal key={i} emoji={p.e} style={p.s} />)}
        <div style={{ position: 'relative', textAlign: 'center', maxWidth: 340 }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>🌸</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 38, fontWeight: 300, color: 'var(--text)', lineHeight: 1.2, marginBottom: 16 }}>Your skin deserves<br /><em>expert care</em></h2>
          <p style={{ color: 'var(--text-3)', fontSize: 15, lineHeight: 1.7 }}>AI-powered personalized skincare analysis, routines, and recommendations — all in one beautiful app.</p>
          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 32 }}>
            {[['🔬', 'Skin Analysis'], ['💊', 'AI Routines'], ['✨', 'Smart Recs']].map(([icon, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form side */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 60px' }}>
        <div style={{ width: '100%', maxWidth: 420, animation: 'fadeUp 0.5s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
            <span style={{ fontSize: 24 }}>🌸</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400 }}>GlowAI</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 400, marginBottom: 8 }}>{title}</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14, marginBottom: 32 }}>{sub}</p>

          {err && <div style={{ background: 'rgba(196,90,90,0.08)', border: '1px solid rgba(196,90,90,0.2)', color: '#c45a5a', padding: '12px 16px', borderRadius: 'var(--radius)', fontSize: 14, marginBottom: 20 }}>{err}</div>}

          <form onSubmit={onSubmit}>
            {children}
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: 24, padding: '13px', fontSize: 15 }}>
              {loading ? <span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : btnLabel}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-3)' }}>{footer}</p>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .auth-deco { display: none !important; }
        }
      `}</style>
    </div>
  );
}
