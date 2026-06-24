import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Mission', id: 'mission' },
  ];

  const btnBase: React.CSSProperties = {
    fontFamily: 'Inter, sans-serif', cursor: 'pointer', fontWeight: 700,
    fontSize: 14, border: 'none', whiteSpace: 'nowrap',
  };

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: scrolled ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.6)',
      backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
      boxShadow: scrolled ? '0 2px 24px rgba(0,0,0,0.08)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(229,231,235,0.8)' : '1px solid transparent',
      transition: 'all 0.3s ease',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 70 }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#F5B400,#FF9500)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(245,180,0,0.35)', fontSize: 20 }}>
              🍱
            </div>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#1F2937', letterSpacing: '-0.5px' }}>
              Food<span style={{ color: '#F5B400' }}>Share</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          {!isMobile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
              {navLinks.map(link => (
                <button key={link.id} onClick={() => scrollTo(link.id)} style={{ background: 'none', border: 'none', padding: 0, fontSize: 15, fontWeight: 600, color: '#374151', cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'color 0.2s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#F5B400')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#374151')}>
                  {link.label}
                </button>
              ))}
            </div>
          )}

          {/* Desktop Auth Buttons */}
          {!isMobile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button id="nav-signin-btn" onClick={() => navigate('/signin')} style={{
                ...btnBase, background: 'transparent', border: '2px solid #1F2937',
                borderRadius: 50, padding: '9px 22px', color: '#1F2937', transition: 'all 0.25s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.color = 'white'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1F2937'; }}>
                Sign In
              </button>
              <button id="nav-signup-btn" onClick={() => navigate('/signup')} style={{
                ...btnBase, background: 'linear-gradient(135deg,#F5B400,#FF9500)', borderRadius: 50,
                padding: '10px 22px', color: '#1F2937', boxShadow: '0 4px 16px rgba(245,180,0,0.4)', transition: 'all 0.25s',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(245,180,0,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(245,180,0,0.4)'; }}>
                Sign Up
              </button>
            </div>
          )}

          {/* Mobile Hamburger */}
          {isMobile && (
            <button aria-label="Toggle navigation menu" onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, borderRadius: 8, color: '#1F2937', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                {menuOpen ? (<><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>) : (<><line x1="3" y1="7" x2="23" y2="7" /><line x1="3" y1="13" x2="23" y2="13" /><line x1="3" y1="19" x2="23" y2="19" /></>)}
              </svg>
            </button>
          )}
        </div>

        {/* Mobile Menu */}
        {isMobile && menuOpen && (
          <div style={{ background: 'white', borderRadius: 16, padding: '20px 24px', marginBottom: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid rgba(245,180,0,0.2)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
              {navLinks.map(link => (
                <button key={link.id} onClick={() => scrollTo(link.id)} style={{ background: 'none', border: 'none', padding: '12px 0', fontSize: 16, fontWeight: 600, color: '#374151', cursor: 'pointer', fontFamily: 'Inter, sans-serif', textAlign: 'left', borderBottom: '1px solid #F3F4F6' }}>
                  {link.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { navigate('/signin'); setMenuOpen(false); }} style={{ flex: 1, background: 'transparent', border: '2px solid #1F2937', borderRadius: 50, padding: '11px 0', fontSize: 14, fontWeight: 600, color: '#1F2937', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
                Sign In
              </button>
              <button onClick={() => { navigate('/signup'); setMenuOpen(false); }} style={{ flex: 1, background: 'linear-gradient(135deg,#F5B400,#FF9500)', border: 'none', borderRadius: 50, padding: '12px 0', fontSize: 14, fontWeight: 700, color: '#1F2937', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
                Sign Up
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
