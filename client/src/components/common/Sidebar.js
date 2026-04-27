import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const NAV = [
  { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/chat', icon: '💬', label: 'AI Chat' },
  { to: '/analysis', icon: '🔬', label: 'Skin Analysis' },
  { to: '/routine', icon: '📋', label: 'My Routine' },
  { to: '/products', icon: '✨', label: 'Products' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
];

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const nav = useNavigate();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  const skinTypeLabel = {
    oily: '💧 Oily', dry: '🌵 Dry', combination: '☯️ Combo',
    sensitive: '🌸 Sensitive', normal: '✨ Normal', unknown: '— Not set'
  };

  return (
    <aside style={{
      width: 'var(--sidebar-w)', flexShrink: 0,
      height: '100vh', overflow: 'hidden',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'relative', zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🌸</span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, lineHeight: 1 }}>GlowAI</div>
            <div style={{ fontSize: 10, color: 'var(--text-4)', marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Skincare Expert</div>
          </div>
        </div>
      </div>

      {/* Skin type chip */}
      {user?.skinProfile?.skinType && (
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Skin Profile</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className="tag tag-rose" style={{ fontSize: 11 }}>
              {skinTypeLabel[user.skinProfile.skinType] || user.skinProfile.skinType}
            </span>
            {user.skinProfile.concerns?.slice(0, 2).map(c => (
              <span key={c} className="tag" style={{ fontSize: 11 }}>{c}</span>
            ))}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        {NAV.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 'var(--radius)',
              marginBottom: 2, fontSize: 14, fontWeight: isActive ? 500 : 400,
              color: isActive ? 'var(--rose-dark)' : 'var(--text-2)',
              background: isActive ? 'var(--rose-light)' : 'transparent',
              transition: 'var(--transition)', textDecoration: 'none'
            })}
          >
            <span style={{ fontSize: 17 }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        {/* Theme toggle */}
        <button onClick={toggle} style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
          borderRadius: 'var(--radius)', width: '100%', fontSize: 13,
          color: 'var(--text-3)', transition: 'var(--transition)'
        }}>
          <span>{isDark ? '☀️' : '🌙'}</span>
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        {/* User */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginTop: 4 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--rose), var(--sage))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0
          }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-4)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
          </div>
          <button onClick={() => { logout(); nav('/login'); }}
            title="Sign out"
            style={{ fontSize: 16, color: 'var(--text-4)', flexShrink: 0, padding: 4 }}>↩</button>
        </div>
      </div>
    </aside>
  );
}
