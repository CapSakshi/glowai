import React, { useState } from 'react';
import AppShell from '../components/common/AppShell';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const MORNING_STEPS = [
  { step: 1, icon: '🫧', name: 'Cleanser', desc: 'Gently wash away overnight buildup', tip: 'Use lukewarm water — hot water strips natural oils.' },
  { step: 2, icon: '💧', name: 'Toner', desc: 'Balance pH and prep skin for actives', tip: 'Pat gently, don\'t rub.' },
  { step: 3, icon: '🍊', name: 'Vitamin C Serum', desc: 'Antioxidant protection & brightening', tip: 'Apply to dry skin for best absorption.' },
  { step: 4, icon: '💊', name: 'Eye Cream', desc: 'Hydrate and protect the delicate eye area', tip: 'Use your ring finger to pat — it\'s the gentlest.' },
  { step: 5, icon: '🌊', name: 'Moisturizer', desc: 'Lock in hydration and strengthen barrier', tip: 'Match weight to your skin type: gel for oily, cream for dry.' },
  { step: 6, icon: '☀️', name: 'Sunscreen SPF 30+', desc: 'Your most important anti-aging product', tip: 'Apply generously — 1/4 tsp for face alone.' },
];

const NIGHT_STEPS = [
  { step: 1, icon: '🛁', name: 'Oil/Micellar Cleanser', desc: 'Dissolve makeup, SPF, and pollutants', tip: 'The first step in double cleansing.' },
  { step: 2, icon: '🫧', name: 'Foaming Cleanser', desc: 'Remove remaining residue', tip: 'Massage for 60 seconds for best results.' },
  { step: 3, icon: '💧', name: 'Hydrating Toner', desc: 'Restore hydration after cleansing', tip: 'Layer 2-3 times for maximum hydration.' },
  { step: 4, icon: '🌙', name: 'Treatment Serum', desc: 'Retinol, AHA/BHA, or Niacinamide', tip: 'Alternate actives on different nights.' },
  { step: 5, icon: '💊', name: 'Eye Cream', desc: 'Richer formulas for overnight repair', tip: 'Use a separate, richer formula than morning.' },
  { step: 6, icon: '🍯', name: 'Night Moisturizer', desc: 'Rich cream to repair skin overnight', tip: 'Skin repairs itself 8x faster at night.' },
];

function RoutineStep({ step, isCompleted, onToggle }) {
  return (
    <div onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 'var(--radius)', border: `1px solid ${isCompleted ? 'var(--sage)' : 'var(--border)'}`, background: isCompleted ? 'var(--sage-light)' : 'var(--surface)', cursor: 'pointer', transition: 'var(--transition)', marginBottom: 8 }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', border: `2px solid ${isCompleted ? 'var(--sage)' : 'var(--border)'}`, background: isCompleted ? 'var(--sage)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'var(--transition)' }}>
        {isCompleted && <span style={{ color: 'white', fontSize: 13, fontWeight: 700 }}>✓</span>}
      </div>
      <div style={{ fontSize: 22, flexShrink: 0 }}>{step.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 500, fontSize: 14, textDecoration: isCompleted ? 'line-through' : 'none', color: isCompleted ? 'var(--text-3)' : 'var(--text)' }}>{step.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{step.desc}</div>
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-4)', maxWidth: 140, textAlign: 'right', lineHeight: 1.3 }}>💡 {step.tip}</div>
    </div>
  );
}

export default function RoutinePage() {
  const { user, updateUser } = useAuth();
  const [completed, setCompleted] = useState(new Set());
  const [aiRoutine, setAiRoutine] = useState('');
  const [generating, setGenerating] = useState(false);
  const [activeView, setActiveView] = useState('morning');

  const toggleStep = (id) => setCompleted(prev => {
    const n = new Set(prev);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const generateAiRoutine = async () => {
    setGenerating(true); setAiRoutine('');
    try {
      const res = await api.post('/skin/generate-routine', {});
      setAiRoutine(res.data.routine);
    } catch { setAiRoutine('❌ Failed to generate routine. Please try again.'); }
    finally { setGenerating(false); }
  };

  const markRoutineDone = async () => {
    try {
      const res = await api.post('/routines/complete');
      if (res.data.success) {
        updateUser({ tracker: res.data.tracker });
        alert('Routine marked as completed! ✅');
        setCompleted(new Set()); 
      }
    } catch (e) {
      alert('Failed to mark routine as done.');
    }
  };

  const steps = activeView === 'morning' ? MORNING_STEPS : NIGHT_STEPS;
  const completedCount = steps.filter((_, i) => completed.has(`${activeView}-${i}`)).length;
  const allCompleted = completedCount === steps.length;
  const today = new Date().toISOString().split('T')[0];
  const isAlreadyDoneToday = user?.tracker?.lastCompleted === today;


  return (
    <AppShell>
      <div style={{ padding: '32px', maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 300, marginBottom: 6 }}>My Skincare Routine</h1>
            <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Track your daily routine and get an AI-generated personalized plan.</p>
          </div>
          {user?.tracker && (
            <div style={{ textAlign: 'center', background: 'var(--surface)', padding: '8px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--gold-light)' }}>
              <div style={{ fontSize: 24 }}>🔥 {user.tracker.currentStreak}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1 }}>Day Streak</div>
            </div>
          )}
        </div>

        {/* Toggle morning / night */}
        <div style={{ display: 'flex', gap: 0, background: 'var(--bg-2)', borderRadius: 'var(--radius)', padding: 4, width: 'fit-content', marginBottom: 24 }}>
          {[['morning', '☀️ Morning'], ['night', '🌙 Evening']].map(([v, label]) => (
            <button key={v} onClick={() => setActiveView(v)}
              style={{ padding: '9px 22px', borderRadius: 10, fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'var(--transition)', background: activeView === v ? 'var(--surface)' : 'transparent', color: activeView === v ? 'var(--text)' : 'var(--text-3)', boxShadow: activeView === v ? 'var(--shadow-sm)' : 'none' }}>{label}</button>
          ))}
        </div>

        {/* Progress */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 4 }}>Today's Progress</div>
            <div style={{ fontSize: 13, color: 'var(--text-3)' }}>{completedCount} of {steps.length} steps done</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: completedCount === steps.length ? 'var(--sage)' : 'var(--text)', transition: 'var(--transition)' }}>
              {Math.round((completedCount / steps.length) * 100)}%
            </div>
            {completedCount === steps.length && <div style={{ fontSize: 12, color: 'var(--sage)' }}>✨ All done!</div>}
          </div>
        </div>

        {/* Steps */}
        <div style={{ marginBottom: 20 }}>
          {steps.map((step, i) => (
            <div key={i} style={{ animation: `fadeUp 0.4s ease ${i * 0.05}s both` }}>
              <RoutineStep step={step} isCompleted={completed.has(`${activeView}-${i}`)} onToggle={() => toggleStep(`${activeView}-${i}`)} />
            </div>
          ))}
        </div>

        {/* Complete Button */}
        {allCompleted && !isAlreadyDoneToday && (
          <div style={{ marginBottom: 32, animation: 'fadeUp 0.3s ease' }}>
            <button className="btn btn-primary" onClick={markRoutineDone} style={{ width: '100%', padding: '16px', fontSize: 16, background: 'var(--sage)' }}>
              ✅ Mark Routine as Done
            </button>
          </div>
        )}
        {isAlreadyDoneToday && (
           <div style={{ marginBottom: 32, padding: '16px', textAlign: 'center', background: 'var(--sage-light)', borderRadius: 'var(--radius)', color: 'var(--sage)', fontWeight: 500 }}>
             You've already completed your routine today! Great job staying consistent. 🔥
           </div>
        )}

        {/* AI Routine Generator */}
        <div style={{ background: 'linear-gradient(135deg, var(--blush), var(--sage-light))', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: aiRoutine ? 20 : 0, flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 6 }}>🌸 AI-Generated Routine</h3>
              <p style={{ fontSize: 13, color: 'var(--text-3)' }}>
                {user?.skinProfile?.skinType !== 'unknown' ? `Personalized for your ${user.skinProfile.skinType} skin` : 'Complete your skin profile for a personalized routine'}
              </p>
            </div>
            <button className="btn btn-primary" onClick={generateAiRoutine} disabled={generating} style={{ flexShrink: 0 }}>
              {generating ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Generating...</> : '✨ Generate My Routine'}
            </button>
          </div>
          {aiRoutine && (
            <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '20px 22px', animation: 'fadeUp 0.4s ease' }}>
              <div className="prose" style={{ fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.75 }}>{aiRoutine}</div>
            </div>
          )}
        </div>

        {/* Weekly treatments */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 16 }}>🗓️ Weekly Treatments</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { icon: '🧽', label: 'Exfoliation', freq: '1–2x per week', tip: 'AHA for glow, BHA for pores' },
              { icon: '😷', label: 'Face Mask', freq: '1x per week', tip: 'Clay mask for oily, sheet mask for dry' },
              { icon: '💆', label: 'Gua Sha / Massage', freq: '2–3x per week', tip: 'Improves circulation and lymph drainage' },
              { icon: '🌿', label: 'Spot Treatment', freq: 'As needed', tip: 'Apply only to active breakouts' },
            ].map(({ icon, label, freq, tip }) => (
              <div key={label} style={{ background: 'var(--bg-2)', borderRadius: 'var(--radius)', padding: '14px 16px' }}>
                <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 11, color: 'var(--rose)', marginBottom: 4, fontWeight: 500 }}>{freq}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{tip}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
