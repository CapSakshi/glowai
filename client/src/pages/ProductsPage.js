import React, { useState, useEffect } from 'react';
import AppShell from '../components/common/AppShell';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const CATEGORIES = ['All', 'cleanser', 'serum', 'moisturizer', 'sunscreen', 'exfoliant', 'eye care', 'lip care'];
const PRICE_RANGES = ['All', 'budget', 'mid-range', 'luxury'];

function ConfidenceBar({ value }) {
  const color = value >= 80 ? 'var(--sage)' : value >= 60 ? 'var(--gold)' : 'var(--rose)';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>
        <span>Match</span><span style={{ color, fontWeight: 500 }}>{value}%</span>
      </div>
      <div className="confidence-bar">
        <div className="confidence-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  );
}

function ProductCard({ p }) {
  const priceColor = { budget: 'var(--sage)', 'mid-range': 'var(--gold)', luxury: '#c084fc' };
  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: 0, cursor: 'default' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--rose-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0 }}>{p.image}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 500, fontSize: 14, lineHeight: 1.3, marginBottom: 3 }}>{p.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{p.brand}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
            <span className="tag" style={{ fontSize: 10 }}>{p.category}</span>
            <span className="tag" style={{ fontSize: 10, color: priceColor[p.priceRange], borderColor: 'transparent', background: `${priceColor[p.priceRange]}18` }}>${p.price}</span>
          </div>
        </div>
      </div>

      <p style={{ fontSize: 13, color: 'var(--text-3)', lineHeight: 1.5, marginBottom: 12 }}>{p.description}</p>

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Key Ingredients</div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {p.ingredients.map(ing => <span key={ing} className="tag tag-sage" style={{ fontSize: 11 }}>{ing}</span>)}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        {p.skinTypes.map(st => <span key={st} className="tag" style={{ fontSize: 11 }}>{st}</span>)}
      </div>

      <ConfidenceBar value={p.confidence} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 14 }}>⭐</span>
          <span style={{ fontSize: 13, fontWeight: 500 }}>{p.rating}</span>
        </div>
        <span style={{ fontSize: 15, fontWeight: 600, fontFamily: 'var(--font-display)' }}>${p.price}</span>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('All');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (user?.skinProfile?.skinType && user.skinProfile.skinType !== 'unknown') params.set('skinType', user.skinProfile.skinType);
        if (category !== 'All') params.set('category', category);
        if (priceRange !== 'All') params.set('priceRange', priceRange);
        if (search) params.set('search', search);
        const res = await api.get(`/products?${params}`);
        setProducts(res.data.products);
      } catch { setProducts([]); }
      finally { setLoading(false); }
    };
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [category, priceRange, search, user]);

  return (
    <AppShell>
      <div style={{ padding: '32px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 300, marginBottom: 6 }}>Product Recommendations</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Curated for {user?.skinProfile?.skinType || 'your'} skin · Sorted by compatibility</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)' }}>🔍</span>
            <input className="input" placeholder="Search products or ingredients..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORIES.slice(0, 5).map(c => (
              <button key={c} onClick={() => setCategory(c)}
                style={{ padding: '7px 14px', borderRadius: 'var(--radius-full)', fontSize: 12, border: `1px solid ${category === c ? 'var(--rose)' : 'var(--border)'}`, background: category === c ? 'var(--rose-light)' : 'var(--surface)', color: category === c ? 'var(--rose-dark)' : 'var(--text-3)', cursor: 'pointer', transition: 'var(--transition)', fontWeight: category === c ? 500 : 400 }}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {PRICE_RANGES.map(r => (
              <button key={r} onClick={() => setPriceRange(r)}
                style={{ padding: '7px 14px', borderRadius: 'var(--radius-full)', fontSize: 12, border: `1px solid ${priceRange === r ? 'var(--gold)' : 'var(--border)'}`, background: priceRange === r ? 'var(--gold-light)' : 'var(--surface)', color: priceRange === r ? 'var(--gold)' : 'var(--text-3)', cursor: 'pointer', transition: 'var(--transition)', fontWeight: priceRange === r ? 500 : 400 }}>
                {r === 'All' ? 'All Prices' : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 20 }}>
          {loading ? 'Loading...' : `${products.length} products found`}
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 280 }} />)}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-3)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <div style={{ fontSize: 16, marginBottom: 8 }}>No products found</div>
            <div style={{ fontSize: 13 }}>Try adjusting your filters</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {products.map((p, i) => (
              <div key={p.id} style={{ animation: `fadeUp 0.4s ease ${i * 0.05}s both` }}>
                <ProductCard p={p} />
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
