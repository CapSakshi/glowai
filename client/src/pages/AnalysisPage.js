import React, { useState, useRef } from 'react';
import AppShell from '../components/common/AppShell';
import api from '../utils/api';

const TABS = ['Photo Analysis', 'Ingredient Analyzer', 'Skin Quiz'];

export default function AnalysisPage() {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [ingredients, setIngredients] = useState('');
  const [productName, setProductName] = useState('');
  const fileRef = useRef(null);

  const [quizAnswers, setQuizAnswers] = useState({});
  const QUIZ_Q = [
    { id: 'q1', q: 'How does your skin feel 1 hour after cleansing?', opts: ['Tight and dry', 'Comfortable', 'Slightly oily in T-zone', 'Very oily all over'] },
    { id: 'q2', q: 'How often do you get breakouts?', opts: ['Rarely', 'Occasionally', 'Frequently', 'Almost always'] },
    { id: 'q3', q: 'How does your skin react to new products?', opts: ['No reaction', 'Mild reaction sometimes', 'Frequent redness/irritation', 'Very sensitive'] },
    { id: 'q4', q: 'How visible are your pores?', opts: ['Not visible', 'Slightly visible', 'Visible, mainly nose/forehead', 'Very visible all over'] },
    { id: 'q5', q: 'Does your skin look dull or dehydrated often?', opts: ['No, it looks healthy', 'Sometimes', 'Often', 'Almost always'] },
  ];

  const handleImageUpload = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const analyzePhoto = async () => {
    if (!fileRef.current?.files[0]) return;
    setLoading(true); setResult('');
    try {
      const form = new FormData();
      form.append('skinImage', fileRef.current.files[0]);
      form.append('question', 'Analyze this skin image. Identify skin type, visible concerns like acne, redness, pigmentation, dryness, or texture issues. Provide specific observations and 3-5 targeted skincare recommendations.');
      const res = await api.post('/skin/analyze-image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data.analysis);
    } catch (e) { setResult('❌ Analysis failed. Please try again or check your API key.'); }
    finally { setLoading(false); }
  };

  const analyzeIngredients = async () => {
    if (!ingredients.trim()) return;
    setLoading(true); setResult('');
    try {
      const res = await api.post('/skin/analyze-ingredients', { ingredients, productName });
      setResult(res.data.analysis);
    } catch (e) { setResult('❌ Analysis failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const analyzeQuiz = async () => {
    if (Object.keys(quizAnswers).length < QUIZ_Q.length) return;
    setLoading(true); setResult('');
    const summary = QUIZ_Q.map(q => `${q.q}: ${q.opts[quizAnswers[q.id]]}`).join('\n');
    try {
      const res = await api.post('/skin/analyze-ingredients', {
        ingredients: `Quiz Results:\n${summary}`,
        productName: 'Skin Type Quiz Analysis'
      });
      setResult(res.data.analysis);
    } catch (e) { setResult('❌ Analysis failed.'); }
    finally { setLoading(false); }
  };

  const ResultBox = ({ text }) => (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24, marginTop: 20, animation: 'fadeUp 0.4s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 18 }}>🌸</span>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Analysis Results</span>
      </div>
      <div className="prose" style={{ fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.75 }}>{text}</div>
    </div>
  );

  return (
    <AppShell>
      <div style={{ padding: '32px', maxWidth: 760, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 300, marginBottom: 6 }}>Skin Analysis</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Upload a photo, analyze ingredients, or take a quiz to understand your skin better.</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-2)', borderRadius: 'var(--radius)', padding: 4, marginBottom: 28, width: 'fit-content' }}>
          {TABS.map((t, i) => (
            <button key={t} onClick={() => { setTab(i); setResult(''); }}
              style={{ padding: '8px 18px', borderRadius: 10, fontSize: 13, fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'var(--transition)', background: tab === i ? 'var(--surface)' : 'transparent', color: tab === i ? 'var(--rose)' : 'var(--text-3)', boxShadow: tab === i ? 'var(--shadow-sm)' : 'none' }}>{t}</button>
          ))}
        </div>

        {/* Photo Analysis */}
        {tab === 0 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div onClick={() => fileRef.current?.click()}
              style={{ border: `2px dashed ${imagePreview ? 'var(--rose)' : 'var(--border)'}`, borderRadius: 'var(--radius-lg)', padding: '40px 24px', textAlign: 'center', cursor: 'pointer', background: imagePreview ? 'var(--rose-light)' : 'var(--surface)', transition: 'var(--transition)', marginBottom: 16 }}>
              {imagePreview ? (
                <div>
                  <img src={imagePreview} alt="Uploaded" style={{ maxHeight: 240, maxWidth: '100%', borderRadius: 'var(--radius)', marginBottom: 12, objectFit: 'cover' }} />
                  <p style={{ fontSize: 13, color: 'var(--rose-dark)' }}>✓ Image ready for analysis — click to change</p>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📷</div>
                  <div style={{ fontWeight: 500, marginBottom: 6 }}>Upload a skin photo</div>
                  <div style={{ fontSize: 13, color: 'var(--text-3)' }}>Supports JPEG, PNG, WebP · Max 5MB</div>
                  <div style={{ fontSize: 12, color: 'var(--text-4)', marginTop: 8 }}>Best results with clean, well-lit photos of your face</div>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
            </div>
            <div style={{ background: 'var(--gold-light)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 16px', fontSize: 13, color: 'var(--text-3)', marginBottom: 20 }}>
              🔒 Privacy note: Your image is analyzed by AI and not stored permanently. Results are for informational purposes only.
            </div>
            <button className="btn btn-primary" onClick={analyzePhoto} disabled={!imagePreview || loading} style={{ width: '100%', padding: 13 }}>
              {loading ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Analyzing...</> : '🔬 Analyze My Skin'}
            </button>
            {result && <ResultBox text={result} />}
          </div>
        )}

        {/* Ingredient Analyzer */}
        {tab === 1 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Product Name (optional)</label>
              <input className="input" placeholder="e.g. CeraVe Moisturizing Cream" value={productName} onChange={e => setProductName(e.target.value)} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Ingredients List *</label>
              <textarea className="input" rows={6} placeholder="Paste the full ingredients list from the product label..." value={ingredients} onChange={e => setIngredients(e.target.value)} style={{ resize: 'vertical' }} />
            </div>
            <button className="btn btn-primary" onClick={analyzeIngredients} disabled={!ingredients.trim() || loading} style={{ width: '100%', padding: 13 }}>
              {loading ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Analyzing...</> : '🔬 Analyze Ingredients'}
            </button>
            {result && <ResultBox text={result} />}
          </div>
        )}

        {/* Skin Quiz */}
        {tab === 2 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginBottom: 24 }}>
              {QUIZ_Q.map((q, qi) => (
                <div key={q.id}>
                  <div style={{ fontWeight: 500, marginBottom: 10, fontSize: 15 }}>{qi + 1}. {q.q}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {q.opts.map((opt, oi) => {
                      const sel = quizAnswers[q.id] === oi;
                      return (
                        <button key={oi} onClick={() => setQuizAnswers(a => ({ ...a, [q.id]: oi }))}
                          style={{ padding: '10px 14px', borderRadius: 'var(--radius)', border: `1px solid ${sel ? 'var(--rose)' : 'var(--border)'}`, background: sel ? 'var(--rose-light)' : 'var(--surface)', color: sel ? 'var(--rose-dark)' : 'var(--text-2)', fontSize: 14, cursor: 'pointer', transition: 'var(--transition)', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, fontWeight: sel ? 500 : 400 }}>
                          <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${sel ? 'var(--rose)' : 'var(--border)'}`, background: sel ? 'var(--rose)' : 'transparent', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {sel && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'white' }} />}
                          </div>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-4)', marginBottom: 16, textAlign: 'center' }}>
              {Object.keys(quizAnswers).length}/{QUIZ_Q.length} questions answered
            </div>
            <button className="btn btn-primary" onClick={analyzeQuiz} disabled={Object.keys(quizAnswers).length < QUIZ_Q.length || loading} style={{ width: '100%', padding: 13 }}>
              {loading ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> Analyzing...</> : '🌸 Analyze My Skin Type'}
            </button>
            {result && <ResultBox text={result} />}
          </div>
        )}
      </div>
    </AppShell>
  );
}
