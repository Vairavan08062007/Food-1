import React from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { authAPI } from '../services/api';

const NAV = [
  { to: '/volunteer/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/volunteer/tasks',     icon: '🎯', label: 'Available Tasks' },
  { to: '/volunteer/deliveries',icon: '🚴', label: 'My Deliveries' },
  { to: '/volunteer/profile',   icon: '👤', label: 'Profile' },
];

const VolunteerLayout: React.FC = () => {
  const navigate = useNavigate();
  const user = authAPI.getCurrentUser();
  const handleLogout = () => { authAPI.logout(); navigate('/signin'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F0FDF4', fontFamily: 'Inter, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: 240, background: '#052E16', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100, boxShadow: '4px 0 24px rgba(0,0,0,0.2)' }}>
        {/* Logo */}
        <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#10B981,#34D399)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🚴</div>
            <div>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 17, color: '#FFF' }}>Food<span style={{ color: '#34D399' }}>Share</span></div>
              <div style={{ fontSize: 11, color: '#4B5563', fontWeight: 600, letterSpacing: '0.05em' }}>VOLUNTEER PANEL</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, marginBottom: 4,
              textDecoration: 'none', fontSize: 14, fontWeight: 600, transition: 'all 0.18s',
              background: isActive ? 'linear-gradient(135deg,#10B98122,#34D39918)' : 'transparent',
              color: isActive ? '#34D399' : '#6B7280',
              border: isActive ? '1px solid #10B98133' : '1px solid transparent',
            })}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#10B981,#34D399)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🚴</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#F9FAFB', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.full_name || 'Volunteer'}</div>
              <div style={{ fontSize: 11, color: '#4B5563' }}>Volunteer Account</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{ width: '100%', padding: '10px', borderRadius: 10, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#FCA5A5', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: 240, flex: 1, minHeight: '100vh' }}><Outlet /></main>
    </div>
  );
};

export default VolunteerLayout;
