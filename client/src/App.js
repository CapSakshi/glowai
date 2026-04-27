import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ChatPage from './pages/ChatPage';
import AnalysisPage from './pages/AnalysisPage';
import ProductsPage from './pages/ProductsPage';
import RoutinePage from './pages/RoutinePage';
import SettingsPage from './pages/SettingsPage';

const NotificationManager = () => {
  const { user } = useAuth();
  
  React.useEffect(() => {
    if (!user || !user.reminders) return;
    
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
    
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const todayStr = days[now.getDay()];
      
      user.reminders.forEach(r => {
        if (r.enabled && r.days.includes(todayStr) && r.time === currentTime) {
          const lastNotified = localStorage.getItem(`glowai_notified_${r.type}`);
          const todayDateStr = now.toISOString().split('T')[0];
          if (lastNotified !== todayDateStr) {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`🌸 Time for your ${r.type} routine!`, {
                body: 'Keep up your skincare streak! Track it now.',
              });
            }
            localStorage.setItem(`glowai_notified_${r.type}`, todayDateStr);
          }
        }
      });
    };
    
    const interval = setInterval(checkReminders, 60000);
    checkReminders();
    return () => clearInterval(interval);
  }, [user]);

  return null;
};


const Private = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>🌸</div>
        <div className="spinner" style={{ width: 28, height: 28, margin: '0 auto' }} />
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

const Public = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <NotificationManager />
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Public><LoginPage /></Public>} />
            <Route path="/signup" element={<Public><SignupPage /></Public>} />
            <Route path="/onboarding" element={<Private><OnboardingPage /></Private>} />
            <Route path="/dashboard" element={<Private><DashboardPage /></Private>} />
            <Route path="/chat" element={<Private><ChatPage /></Private>} />
            <Route path="/chat/:sessionId" element={<Private><ChatPage /></Private>} />
            <Route path="/analysis" element={<Private><AnalysisPage /></Private>} />
            <Route path="/products" element={<Private><ProductsPage /></Private>} />
            <Route path="/routine" element={<Private><RoutinePage /></Private>} />
            <Route path="/settings" element={<Private><SettingsPage /></Private>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
