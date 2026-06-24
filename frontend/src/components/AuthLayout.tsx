import React from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
  maxWidth?: number;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, maxWidth = 520 }) => {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #FFFBF0 0%, #FFF8E7 40%, #FFFDF8 100%)',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Inter, sans-serif',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Subtle background decoration */}
      <div style={{ position: 'absolute', top: -200, right: -200, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,159,11,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -150, left: -150, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,159,11,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '40%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.03) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Top Nav Bar */}
      <header style={{
        padding: '0 40px',
        height: 68,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(245,159,11,0.12)',
        background: 'rgba(255,255,255,0.7)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg,#F59E0B,#FF9500)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: '0 4px 12px rgba(245,159,11,0.3)',
          }}>🍱</div>
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#1C1917' }}>
            Food<span style={{ color: '#F59E0B' }}>Share</span>
          </span>
        </Link>
        <Link to="/" style={{ fontSize: 13, color: '#78716C', textDecoration: 'none', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
          ← Back to Home
        </Link>
      </header>

      {/* Main content area */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{
          width: '100%',
          maxWidth: maxWidth,
          background: '#FFFFFF',
          borderRadius: 24,
          boxShadow: '0 4px 6px rgba(0,0,0,0.03), 0 20px 60px rgba(0,0,0,0.07), 0 0 0 1px rgba(245,159,11,0.08)',
          padding: '40px 44px',
          position: 'relative',
        }}>
          {/* Accent top border */}
          <div style={{ position: 'absolute', top: 0, left: 40, right: 40, height: 3, borderRadius: '0 0 4px 4px', background: 'linear-gradient(90deg, #F59E0B, #FF9500)' }} />
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer style={{ padding: '20px', textAlign: 'center', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
        <p style={{ fontSize: 12, color: '#A8A29E', margin: 0 }}>
          © 2024 FoodShare. Built to end food waste. &nbsp;·&nbsp;
          <a href="#" style={{ color: '#F59E0B', textDecoration: 'none' }}>Privacy</a>
          &nbsp;·&nbsp;
          <a href="#" style={{ color: '#F59E0B', textDecoration: 'none' }}>Terms</a>
        </p>
      </footer>
    </div>
  );
};

export default AuthLayout;
