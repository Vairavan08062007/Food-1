import React from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';

const ROLE_CONFIG: Record<string, { icon: string; color: string; bg: string; label: string; desc: string }> = {
  ADMIN: { icon: '🛡️', color: '#7C3AED', bg: '#F5F3FF', label: 'Admin Dashboard', desc: 'Manage users, approve registrations, and oversee the platform.' },
  DONOR: { icon: '🍱', color: '#D97706', bg: '#FFFBEB', label: 'Donor Dashboard', desc: 'Post food donations, track your contributions, and connect with receivers.' },
  RECEIVER: { icon: '🏛️', color: '#059669', bg: '#F0FDF4', label: 'Receiver Dashboard', desc: 'Request food, track deliveries, and manage your organization.' },
  VOLUNTEER: { icon: '🚴', color: '#2563EB', bg: '#EFF6FF', label: 'Volunteer Dashboard', desc: 'Find delivery tasks, track your impact, and earn recognition.' },
};

const DashboardPage: React.FC = () => {
  const user = authAPI.getCurrentUser();
  const role = user?.role || 'USER';
  const cfg = ROLE_CONFIG[role] || { icon: '👤', color: '#374151', bg: '#F9FAFB', label: 'Dashboard', desc: 'Welcome to FoodShare.' };

  const handleLogout = () => {
    authAPI.logout();
    window.location.href = '/signin';
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'Inter, sans-serif' }}>
      {/* Top bar */}
      <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E5E7EB', padding: '0 40px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#F59E0B,#FF9500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>🍱</div>
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#1C1917' }}>Food<span style={{ color: '#F59E0B' }}>Share</span></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: cfg.bg, border: `1px solid ${cfg.color}30`, borderRadius: 50, padding: '4px 14px', fontSize: 13, fontWeight: 700, color: cfg.color }}>
            {cfg.icon} {role}
          </div>
          <span style={{ fontSize: 14, color: '#374151', fontWeight: 600 }}>{user?.full_name || 'User'}</span>
          <button onClick={handleLogout} style={{ fontSize: 13, color: '#EF4444', fontWeight: 700, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: '6px 14px', cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 900, margin: '60px auto', padding: '0 24px' }}>
        {/* Welcome card */}
        <div style={{ background: '#FFFFFF', borderRadius: 24, padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #F3F4F6', marginBottom: 28, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}99)` }} />
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, flexShrink: 0, border: `2px solid ${cfg.color}20` }}>
              {cfg.icon}
            </div>
            <div>
              <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', marginBottom: 8 }}>
                Welcome, {user?.full_name?.split(' ')[0] || 'User'}! 👋
              </h1>
              <p style={{ color: '#6B7280', fontSize: 15, lineHeight: 1.6, margin: 0 }}>{cfg.desc}</p>
            </div>
          </div>
        </div>

        {/* Coming soon */}
        <div style={{ background: '#FFFFFF', borderRadius: 20, padding: '48px 40px', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', border: '1px solid #F3F4F6', textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🚧</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 24, color: '#1C1917', marginBottom: 10 }}>Dashboard Coming Soon</h2>
          <p style={{ color: '#78716C', fontSize: 15, maxWidth: 440, margin: '0 auto 28px', lineHeight: 1.7 }}>
            The full <strong>{cfg.label}</strong> is currently under development and will be available in the next release.
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 50, padding: '8px 20px', marginBottom: 28 }}>
            <span style={{ fontSize: 14 }}>✅</span>
            <span style={{ fontSize: 13, color: '#92400E', fontWeight: 700 }}>Authentication working — logged in as {role}</span>
          </div>
          <br />
          <Link to="/" style={{ display: 'inline-block', padding: '12px 28px', borderRadius: 12, background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 15, textDecoration: 'none', boxShadow: '0 4px 16px rgba(245,159,11,0.35)' }}>
            ← Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
