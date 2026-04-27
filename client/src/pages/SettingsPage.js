import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppShell from '../components/common/AppShell';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';

const SKIN_TYPES = ['oily', 'dry', 'combination', 'sensitive', 'normal'];
const CONCERNS_ALL = ['acne', 'aging', 'hyperpigmentation', 'redness', 'dullness', 'pores', 'dryness', 'sensitivity', 'texture'];
const BUDGETS = ['budget', 'mid-range', 'luxury', 'any'];

export default function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  const { theme, toggle, isDark } = useTheme();
  const nav = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    skinType: user?.skinProfile?.skinType || 'unknown',
    concerns: user?.skinProfile?.concerns || [],
    budget: user?.skinProfile?.budget || 'any',
    age: user?.skinProfile?.age || '',
    climate: user?.skinProfile?.climate || '',
  });

  const [reminders, setReminders] = useState(
    user?.reminders || [
      { type: 'morning', time: '08:00', enabled: false, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      { type: 'evening', time: '21:00', enabled: false, days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    ]
  );

  const toggleConcern = c => setProfile(p => ({
    ...p, concerns: p.concerns.includes(c) ? p.concerns.filter(x => x !== c) : [...p.concerns, c]
  }));

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await api.put('/skin/profile', profile);
      updateUser({ skinProfile: res.data.skinProfile });
      showSaved();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const saveReminders = async () => {
    setSaving(true);
    try {
      await api.put('/routines/reminders', { reminders });
      updateUser({ reminders });
      showSaved();
    } catch { }
    finally { setSaving(false); }
  };

  const showSaved = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const TABS = [
    { id: 'profile', label: '🌸 Skin Profile' },
    { id: 'reminders', label: '🔔 Reminders' },
    { id: 'appearance', label: '🎨 Appearance' },
    { id: 'account', label: '👤 Account' },
  ];

  const chip = (label, selected, onClick) => (
    <button key={label} onClick={onClick}
      style={{ padding: '7px 14px', borderRadius: 'var(--radius-full)', fontSize: 13, border: `1px solid ${selected ? 'var(--rose)' : 'var(--border)'}`, background: selected ? 'var(--rose-light)' : 'var(--surface)', color: selected ? 'var(--rose-dark)' : 'var(--text-2)', cursor: 'pointer', transition: 'var(--transition)', fontWeight: selected ? 500 : 400, textTransform: 'capitalize' }}>
      {label}
    </button>
  );

  return (
    <AppShell>
      <div style={{ padding: '32px', maxWidth: 700, margin: '0 auto' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 300, marginBottom: 28 }}>Settings</h1>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-2)', borderRadius: 'var(--radius)', padding: 4, marginBottom: 28, flexWrap: 'wrap' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              style={{ padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'var(--transition)', background: activeTab === t.id ? 'var(--surface)' : 'transparent', color: activeTab === t.id ? 'var(--text)' : 'var(--text-3)', boxShadow: activeTab === t.id ? 'var(--shadow-sm)' : 'none' }}>{t.label}</button>
          ))}
        </div>

        {/* Saved banner */}
        {saved && <div style={{ background: 'var(--sage-light)', border: '1px solid var(--sage)', color: 'var(--sage-dark)', padding: '12px 16px', borderRadius: 'var(--radius)', fontSize: 14, marginBottom: 20, animation: 'fadeUp 0.3s ease' }}>✓ Settings saved successfully</div>}

        {/* Profile tab */}
        {activeTab === 'profile' && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 20 }}>Skin Profile</h3>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Skin Type</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {SKIN_TYPES.map(t => chip(t, profile.skinType === t, () => setProfile(p => ({ ...p, skinType: t }))))}
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Skin Concerns</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {CONCERNS_ALL.map(c => chip(c, profile.concerns.includes(c), () => toggleConcern(c)))}
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Budget</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {BUDGETS.map(b => chip(b, profile.budget === b, () => setProfile(p => ({ ...p, budget: b }))))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Age</label>
                  <input className="input" type="number" min="13" max="100" value={profile.age} onChange={e => setProfile(p => ({ ...p, age: e.target.value }))} placeholder="Your age" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Climate</label>
                  <input className="input" value={profile.climate} onChange={e => setProfile(p => ({ ...p, climate: e.target.value }))} placeholder="e.g. Humid, Dry, Tropical" />
                </div>
              </div>

              <button className="btn btn-primary" onClick={saveProfile} disabled={saving} style={{ marginTop: 24 }}>
                {saving ? <span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : '💾 Save Profile'}
              </button>
            </div>
          </div>
        )}

        {/* Reminders tab */}
        {activeTab === 'reminders' && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 6 }}>Skincare Reminders</h3>
              <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 24 }}>Browser notifications to keep your routine consistent.</p>
              {reminders.map((r, i) => (
                <div key={r.type} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 20 }}>{r.type === 'morning' ? '☀️' : '🌙'}</span>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 15, textTransform: 'capitalize' }}>{r.type} Routine</div>
                        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Daily skincare reminder</div>
                      </div>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, flexShrink: 0 }}>
                      <input type="checkbox" checked={r.enabled} onChange={e => setReminders(prev => prev.map((x, j) => j === i ? { ...x, enabled: e.target.checked } : x))} style={{ opacity: 0, width: 0, height: 0 }} />
                      <span onClick={() => setReminders(prev => prev.map((x, j) => j === i ? { ...x, enabled: !x.enabled } : x))} style={{ position: 'absolute', cursor: 'pointer', inset: 0, background: r.enabled ? 'var(--sage)' : 'var(--border)', borderRadius: 24, transition: 'var(--transition)' }}>
                        <span style={{ position: 'absolute', content: '', width: 18, height: 18, borderRadius: '50%', background: 'white', top: 3, left: r.enabled ? 23 : 3, transition: 'var(--transition)', display: 'block', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
                      </span>
                    </label>
                  </div>
                  {r.enabled && (
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-3)', display: 'block', marginBottom: 6 }}>Time</label>
                      <input type="time" value={r.time} onChange={e => setReminders(prev => prev.map((x, j) => j === i ? { ...x, time: e.target.value } : x))}
                        style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '8px 12px', color: 'var(--text)', fontSize: 14, outline: 'none' }} />
                    </div>
                  )}
                </div>
              ))}
              <button className="btn btn-primary" onClick={saveReminders} disabled={saving}>
                {saving ? <span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : '🔔 Save Reminders'}
              </button>
            </div>
          </div>
        )}

        {/* Appearance tab */}
        {activeTab === 'appearance' && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 20 }}>Appearance</h3>
              <div style={{ display: 'flex', gap: 12 }}>
                {[['light', '☀️', 'Light Mode'], ['dark', '🌙', 'Dark Mode']].map(([t, ic, label]) => (
                  <div key={t} onClick={() => theme !== t && toggle()}
                    style={{ flex: 1, padding: '20px', borderRadius: 'var(--radius-lg)', border: `2px solid ${theme === t ? 'var(--rose)' : 'var(--border)'}`, background: theme === t ? 'var(--rose-light)' : 'var(--surface)', cursor: 'pointer', textAlign: 'center', transition: 'var(--transition)' }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{ic}</div>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Account tab */}
        {activeTab === 'account' && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 20 }}>Account</h3>
              <div style={{ marginBottom: 20, padding: '16px', background: 'var(--bg-2)', borderRadius: 'var(--radius)', display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, var(--rose), var(--sage))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: 'white' }}>
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 500 }}>{user?.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-3)' }}>{user?.email}</div>
                </div>
              </div>
              <button className="btn" style={{ background: 'rgba(196,90,90,0.08)', color: '#c45a5a', border: '1px solid rgba(196,90,90,0.2)', width: '100%', padding: '11px' }} onClick={() => { logout(); nav('/login'); }}>
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
