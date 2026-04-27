import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const STEPS = [
  {
    id: 'skin-type', title: 'What\'s your skin type?', sub: 'Select the option that best describes your skin',
    type: 'single', field: 'skinType',
    options: [
      { value: 'oily', label: 'Oily', icon: '💧', desc: 'Shiny, enlarged pores, prone to breakouts' },
      { value: 'dry', label: 'Dry', icon: '🌵', desc: 'Tight, flaky, dull, may feel itchy' },
      { value: 'combination', label: 'Combination', icon: '☯️', desc: 'Oily T-zone, dry cheeks' },
      { value: 'sensitive', label: 'Sensitive', icon: '🌸', desc: 'Reacts easily, redness, irritation' },
      { value: 'normal', label: 'Normal', icon: '✨', desc: 'Balanced, few imperfections' },
    ]
  },
  {
    id: 'concerns', title: 'What are your skin concerns?', sub: 'Select all that apply',
    type: 'multi', field: 'concerns',
    options: [
      { value: 'acne', label: 'Acne & Breakouts', icon: '🔴' },
      { value: 'aging', label: 'Fine Lines & Aging', icon: '⏳' },
      { value: 'hyperpigmentation', label: 'Dark Spots', icon: '🟤' },
      { value: 'redness', label: 'Redness', icon: '🌹' },
      { value: 'dullness', label: 'Dullness', icon: '🌫️' },
      { value: 'pores', label: 'Large Pores', icon: '🔬' },
      { value: 'dryness', label: 'Dryness', icon: '💧' },
      { value: 'sensitivity', label: 'Sensitivity', icon: '🌸' },
    ]
  },
  {
    id: 'budget', title: 'What\'s your skincare budget?', sub: 'We\'ll recommend products in your price range',
    type: 'single', field: 'budget',
    options: [
      { value: 'budget', label: 'Budget-Friendly', icon: '💚', desc: 'Under $20 per product' },
      { value: 'mid-range', label: 'Mid-Range', icon: '💛', desc: '$20–$60 per product' },
      { value: 'luxury', label: 'Luxury', icon: '💎', desc: '$60+ per product' },
      { value: 'any', label: 'No Preference', icon: '🌟', desc: 'Show me all options' },
    ]
  },
  {
    id: 'lifestyle', title: 'Tell us about your lifestyle', sub: 'Helps us tailor advice to your daily habits',
    type: 'lifestyle', field: 'lifestyle'
  }
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ skinType: '', concerns: [], budget: 'any', lifestyle: { sleepHours: '', waterIntake: '', stressLevel: '', sunExposure: '' }, age: '' });
  const [loading, setLoading] = useState(false);
  const { updateUser } = useAuth();
  const nav = useNavigate();

  const cur = STEPS[step];
  const progress = ((step) / STEPS.length) * 100;

  const toggleSingle = (field, value) => setData(d => ({ ...d, [field]: value }));
  const toggleMulti = (field, value) => setData(d => ({
    ...d, [field]: d[field].includes(value) ? d[field].filter(v => v !== value) : [...d[field], value]
  }));

  const canNext = () => {
    if (cur.type === 'single') return !!data[cur.field];
    if (cur.type === 'multi') return data[cur.field].length > 0;
    return true;
  };

  const finish = async () => {
    setLoading(true);
    try {
      const res = await api.put('/skin/profile', data);
      updateUser({ skinProfile: res.data.skinProfile, onboardingComplete: true });
      nav('/dashboard');
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const s = { card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', cursor: 'pointer', transition: 'var(--transition)', display: 'flex', alignItems: 'flex-start', gap: 14 } };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40, justifyContent: 'center' }}>
          <span style={{ fontSize: 22 }}>🌸</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>GlowAI</span>
        </div>

        {/* Progress */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Step {step + 1} of {STEPS.length}</span>
            <span style={{ fontSize: 12, color: 'var(--rose)', fontWeight: 500 }}>{Math.round(progress)}% complete</span>
          </div>
          <div style={{ height: 3, background: 'var(--bg-3)', borderRadius: 2 }}>
            <div style={{ height: '100%', background: 'var(--rose)', borderRadius: 2, width: `${progress}%`, transition: 'width 0.4s ease' }} />
          </div>
        </div>

        {/* Step content */}
        <div key={step} style={{ animation: 'fadeUp 0.4s ease' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 400, marginBottom: 8 }}>{cur.title}</h2>
          <p style={{ color: 'var(--text-3)', fontSize: 14, marginBottom: 28 }}>{cur.sub}</p>

          {/* Single / Multi select */}
          {(cur.type === 'single' || cur.type === 'multi') && (
            <div style={{ display: 'grid', gridTemplateColumns: cur.options.length > 4 ? '1fr 1fr' : '1fr', gap: 10 }}>
              {cur.options.map(opt => {
                const selected = cur.type === 'single' ? data[cur.field] === opt.value : data[cur.field].includes(opt.value);
                return (
                  <div key={opt.value}
                    style={{ ...s.card, border: `1px solid ${selected ? 'var(--rose)' : 'var(--border)'}`, background: selected ? 'var(--rose-light)' : 'var(--surface)' }}
                    onClick={() => cur.type === 'single' ? toggleSingle(cur.field, opt.value) : toggleMulti(cur.field, opt.value)}
                  >
                    <span style={{ fontSize: 22, flexShrink: 0 }}>{opt.icon}</span>
                    <div>
                      <div style={{ fontWeight: 500, color: selected ? 'var(--rose-dark)' : 'var(--text)', fontSize: 15 }}>{opt.label}</div>
                      {opt.desc && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{opt.desc}</div>}
                    </div>
                    {selected && <div style={{ marginLeft: 'auto', color: 'var(--rose)', flexShrink: 0 }}>✓</div>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Lifestyle */}
          {cur.type === 'lifestyle' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>Age (optional)</label>
                <input className="input" type="number" min="13" max="100" placeholder="Your age" value={data.age}
                  onChange={e => setData(d => ({ ...d, age: e.target.value }))} style={{ maxWidth: 160 }} />
              </div>
              {[
                { key: 'sleepHours', label: 'Average Sleep', options: ['Less than 5h', '5–6h', '7–8h', '8h+'] },
                { key: 'waterIntake', label: 'Daily Water Intake', options: ['< 1L', '1–1.5L', '2L', '2L+'] },
                { key: 'stressLevel', label: 'Stress Level', options: ['Low', 'Moderate', 'High', 'Very High'] },
                { key: 'sunExposure', label: 'Sun Exposure', options: ['Minimal', 'Moderate', 'High', 'Very High'] },
              ].map(({ key, label, options }) => (
                <div key={key}>
                  <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 8 }}>{label}</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {options.map(o => {
                      const sel = data.lifestyle[key] === o;
                      return <button key={o} onClick={() => setData(d => ({ ...d, lifestyle: { ...d.lifestyle, [key]: o } }))}
                        style={{ padding: '7px 14px', borderRadius: 'var(--radius-full)', fontSize: 13, border: `1px solid ${sel ? 'var(--rose)' : 'var(--border)'}`, background: sel ? 'var(--rose-light)' : 'var(--surface)', color: sel ? 'var(--rose-dark)' : 'var(--text-2)', cursor: 'pointer', transition: 'var(--transition)', fontWeight: sel ? 500 : 400 }}>{o}</button>
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 12, marginTop: 36, justifyContent: 'space-between' }}>
          {step > 0
            ? <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)}>← Back</button>
            : <div />}
          {step < STEPS.length - 1
            ? <button className="btn btn-primary" onClick={() => setStep(s => s + 1)} disabled={!canNext()}>Continue →</button>
            : <button className="btn btn-primary" onClick={finish} disabled={loading} style={{ minWidth: 160 }}>
                {loading ? <span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : '🌸 Complete Setup'}
              </button>
          }
        </div>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--text-4)' }}>You can update these anytime in Settings</p>
      </div>
    </div>
  );
}
