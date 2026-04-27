import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/common/AppShell';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const timeOfDay = () => {
  const h = new Date().getHours();
  if (h < 12) return { greeting: 'Good morning', icon: '☀️' };
  if (h < 17) return { greeting: 'Good afternoon', icon: '🌤️' };
  return { greeting: 'Good evening', icon: '🌙' };
};

const QUICK_ACTIONS = [
  { icon: '💬', label: 'Ask AI', sub: 'Get personalized advice', to: '/chat', color: 'var(--rose)' },
  { icon: '🔬', label: 'Analyze Skin', sub: 'Upload photo or answer questions', to: '/analysis', color: 'var(--sage)' },
  { icon: '📋', label: 'My Routine', sub: 'Morning & night routine', to: '/routine', color: 'var(--gold)' },
  { icon: '✨', label: 'Products', sub: 'Curated recommendations', to: '/products', color: '#c084fc' },
];

const TIPS = [
  '🌸 Always apply sunscreen as the last step of your morning routine — even on cloudy days.',
  '💧 Hyaluronic acid works best when applied to damp skin to lock in extra moisture.',
  '🌙 Your skin repairs itself overnight — a rich moisturizer before bed makes a big difference.',
  '🥤 Drinking 8 glasses of water daily contributes to plump, hydrated-looking skin.',
  '🧼 Over-cleansing can strip the skin barrier — twice daily is enough for most skin types.',
  '☀️ SPF 30+ blocks ~97% of UVB rays. Reapply every 2 hours in direct sun.',
  '🍊 Vitamin C + SPF is a powerful anti-aging combo for morning routines.',
  '🌿 Niacinamide is one of the most versatile ingredients — it works for almost every skin type.',
];

export default function DashboardPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const { greeting, icon } = timeOfDay();
  const [sessions, setSessions] = useState([]);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const profile = user?.skinProfile;

  useEffect(() => {
    api.get('/chat/sessions').then(r => setSessions(r.data.sessions || [])).catch(() => {});
  }, []);

  const skinComplete = profile?.analysisComplete;

  return (
    <AppShell>
      <div style={{ padding: '32px 32px 60px', maxWidth: 900, margin: '0 auto' }}>

        {/* Hero greeting */}
        <div style={{ marginBottom: 36, animation: 'fadeUp 0.5s ease', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 6 }}>{icon} {greeting}</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 300, lineHeight: 1.1, marginBottom: 10 }}>
              {user?.name?.split(' ')[0] || 'Beautiful'},
            </h1>
            <p style={{ color: 'var(--text-3)', fontSize: 15 }}>
              {skinComplete ? 'Your personalized skincare dashboard is ready.' : 'Complete your skin profile to unlock personalized recommendations.'}
            </p>
          </div>
          {user?.tracker?.currentStreak > 0 && (
            <div onClick={() => nav('/routine')} style={{ cursor: 'pointer', textAlign: 'center', background: 'linear-gradient(135deg, var(--surface), var(--gold-light))', padding: '10px 18px', borderRadius: 'var(--radius)', border: '1px solid var(--gold)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: 26, fontWeight: 600 }}>🔥 {user.tracker.currentStreak}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 }}>Day Streak</div>
            </div>
          )}
        </div>

        {/* Skin profile banner if incomplete */}
        {!skinComplete && (
          <div style={{ background: 'linear-gradient(135deg, var(--blush), var(--sage-light))', border: '1px solid var(--rose-light)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, animation: 'fadeUp 0.5s ease 0.1s both', cursor: 'pointer' }} onClick={() => nav('/onboarding')}>
            <div>
              <div style={{ fontWeight: 500, color: 'var(--text)', marginBottom: 4 }}>🌸 Complete Your Skin Profile</div>
              <div style={{ fontSize: 13, color: 'var(--text-3)' }}>Get fully personalized AI recommendations tailored to your unique skin</div>
            </div>
            <button className="btn btn-primary" style={{ flexShrink: 0 }}>Start Now →</button>
          </div>
        )}

        {/* Skin profile card */}
        {skinComplete && (
          <div className="card" style={{ marginBottom: 28, animation: 'fadeUp 0.5s ease 0.1s both', background: 'linear-gradient(135deg, var(--surface) 0%, var(--blush) 100%)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400 }}>Your Skin Profile</h3>
              <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => nav('/settings')}>Edit</button>
            </div>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {[
                { label: 'Skin Type', value: profile.skinType || '—', icon: '🌸' },
                { label: 'Top Concern', value: profile.concerns?.[0] || '—', icon: '🎯' },
                { label: 'Budget', value: profile.budget || '—', icon: '💰' },
                { label: 'Last Updated', value: profile.lastAnalyzed ? new Date(profile.lastAnalyzed).toLocaleDateString() : '—', icon: '📅' },
              ].map(({ label, value, icon }) => (
                <div key={label} style={{ flex: 1, minWidth: 100 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text)', textTransform: 'capitalize' }}>{icon} {value}</div>
                </div>
              ))}
            </div>
            {profile.concerns?.length > 0 && (
              <div style={{ marginTop: 16, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {profile.concerns.map(c => <span key={c} className="tag tag-rose" style={{ fontSize: 12 }}>{c}</span>)}
              </div>
            )}
          </div>
        )}

        {/* Quick actions grid */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 16, animation: 'fadeUp 0.5s ease 0.15s both' }}>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 14, animation: 'fadeUp 0.5s ease 0.2s both' }}>
            {QUICK_ACTIONS.map(({ icon, label, sub, to, color }) => (
              <div key={to} className="card card-hover" onClick={() => nav(to)}
                style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 12 }}>{icon}</div>
                <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.4 }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent chats */}
        {sessions.length > 0 && (
          <div style={{ marginBottom: 32, animation: 'fadeUp 0.5s ease 0.25s both' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400 }}>Recent Conversations</h2>
              <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => nav('/chat')}>View all</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {sessions.slice(0, 3).map(s => (
                <div key={s._id} className="card card-hover" onClick={() => nav(`/chat/${s._id}`)}
                  style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px' }}>
                  <span style={{ fontSize: 20 }}>💬</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-4)', marginTop: 2 }}>{s.messages?.length || 0} messages · {new Date(s.updatedAt).toLocaleDateString()}</div>
                  </div>
                  <span style={{ color: 'var(--text-4)', fontSize: 16 }}>›</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Daily tip */}
        <div style={{ background: 'linear-gradient(135deg, var(--sage-light), var(--gold-light))', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', animation: 'fadeUp 0.5s ease 0.3s both' }}>
          <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Daily Skincare Tip</div>
          <p style={{ fontSize: 15, color: 'var(--text)', lineHeight: 1.6 }}>{tip}</p>
        </div>
      </div>
    </AppShell>
  );
}
