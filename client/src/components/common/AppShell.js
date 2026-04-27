import React, { useState } from 'react';
import Sidebar from './Sidebar';

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 9, display: 'none' }}
          className="mobile-overlay" />
      )}

      {/* Desktop sidebar */}
      <div className="sidebar-desktop">
        <Sidebar />
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div style={{ position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 20 }} className="sidebar-mobile">
          <Sidebar onClose={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="main-content">
        {/* Mobile top bar */}
        <div className="mobile-topbar" style={{
          display: 'none', padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
          alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🌸</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>GlowAI</span>
          </div>
          <button onClick={() => setSidebarOpen(s => !s)}
            style={{ fontSize: 20, color: 'var(--text-2)', padding: 4 }}>☰</button>
        </div>

        {children}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .mobile-topbar { display: flex !important; }
          .mobile-overlay { display: block !important; }
        }
        @media (min-width: 769px) {
          .sidebar-desktop { display: flex !important; }
          .sidebar-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}
