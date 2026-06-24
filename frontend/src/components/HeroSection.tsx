import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import heroIllustration from '../assets/hero_illustration.png';

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      id="home"
      style={{
        background: 'linear-gradient(140deg, #FFF8E7 0%, #FFFDF5 55%, #FFF0B3 100%)',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: 70,
      }}
    >
      {/* Background decoration */}
      <div
        style={{
          position: 'absolute',
          top: -150,
          right: -150,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,180,0,0.13) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -100,
          left: -100,
          width: 450,
          height: 450,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(22,163,74,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Floating food emojis */}
      {[
        { emoji: '🥗', top: '18%', left: '2%', size: 28, delay: 0 },
        { emoji: '🍱', top: '72%', left: '4%', size: 22, delay: 0.5 },
        { emoji: '🥘', top: '35%', right: '3%', size: 30, delay: 1 },
        { emoji: '🍚', top: '65%', right: '5%', size: 24, delay: 0.3 },
        { emoji: '🥦', top: '85%', left: '8%', size: 26, delay: 0.8 },
      ].map((item, i) => (
        <div
          key={i}
          className="anim-float"
          style={{
            position: 'absolute',
            fontSize: item.size,
            opacity: 0.12,
            top: item.top,
            left: (item as any).left,
            right: (item as any).right,
            animationDelay: `${item.delay}s`,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {item.emoji}
        </div>
      ))}

      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '60px 24px',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 64,
          flexWrap: 'wrap',
        }}
      >
        {/* ===== LEFT CONTENT ===== */}
        <div
          style={{
            flex: '1 1 440px',
            minWidth: 0,
            opacity: loaded ? 1 : 0,
            transform: loaded ? 'translateX(0)' : 'translateX(-40px)',
            transition: 'all 0.8s ease',
          }}
        >
          {/* Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(245,180,0,0.15)',
              border: '1px solid rgba(245,180,0,0.35)',
              color: '#92400E',
              fontWeight: 600,
              fontSize: 13,
              padding: '7px 16px',
              borderRadius: 50,
              marginBottom: 24,
            }}
          >
            <span>🌍</span>
            India's Food Redistribution Network
          </div>

          {/* Heading */}
          <h1
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 900,
              fontSize: 'clamp(38px, 5vw, 64px)',
              color: '#1F2937',
              lineHeight: 1.1,
              marginBottom: 24,
              letterSpacing: '-1px',
            }}
          >
            Stop Food Waste.{' '}
            <span className="gradient-text">Feed Lives.</span>
          </h1>

          {/* Description */}
          <p
            style={{
              fontSize: 17,
              color: '#4B5563',
              lineHeight: 1.85,
              marginBottom: 16,
              maxWidth: 520,
            }}
          >
            Every day, large quantities of edible food are discarded from restaurants, hotels,
            events, and households, while millions of people continue to face hunger and
            undernourishment.
          </p>
          <p
            style={{
              fontSize: 17,
              color: '#4B5563',
              lineHeight: 1.85,
              marginBottom: 40,
              maxWidth: 520,
            }}
          >
            Our platform connects food donors with NGOs, orphanages, old-age homes, and community
            organizations to ensure surplus food reaches those who need it most.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 44 }}>
            <button
              id="hero-donate-btn"
              onClick={() => navigate('/signup')}
              className="anim-pulse-glow"
              style={{
                background: 'linear-gradient(135deg, #F5B400, #FF9500)',
                border: 'none', borderRadius: 50, padding: '15px 32px', fontSize: 16,
                fontWeight: 700, color: '#1F2937', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                display: 'flex', alignItems: 'center', gap: 8, transition: 'transform 0.25s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              🍽️ Donate Food
            </button>
            <button
              id="hero-volunteer-btn"
              onClick={() => navigate('/signup')}
              style={{
                background: 'transparent', border: '2px solid #1F2937', borderRadius: 50,
                padding: '14px 32px', fontSize: 16, fontWeight: 600, color: '#1F2937',
                cursor: 'pointer', fontFamily: 'Inter, sans-serif', display: 'flex',
                alignItems: 'center', gap: 8, transition: 'all 0.25s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#1F2937'; e.currentTarget.style.color = 'white'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1F2937'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              🤝 Become a Volunteer
            </button>
          </div>

          {/* Trust badges */}
          <div
            style={{
              display: 'flex',
              gap: 28,
              flexWrap: 'wrap',
              paddingTop: 28,
              borderTop: '1px solid rgba(0,0,0,0.06)',
            }}
          >
            {[
              { icon: '✅', label: 'Verified NGOs' },
              { icon: '🔒', label: 'Secure Platform' },
              { icon: '📍', label: 'Pan-India Network' },
            ].map((item) => (
              <div
                key={item.label}
                style={{ display: 'flex', alignItems: 'center', gap: 7 }}
              >
                <span style={{ fontSize: 18 }}>{item.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ===== RIGHT ILLUSTRATION ===== */}
        <div
          className="anim-float"
          style={{
            flex: '1 1 380px',
            minWidth: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 0.9s ease 0.3s',
            position: 'relative',
          }}
        >
          {/* Glow ring */}
          <div
            style={{
              position: 'absolute',
              width: '90%',
              height: '90%',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245,180,0,0.18) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Image card */}
          <div style={{ position: 'relative', width: '100%', maxWidth: 480 }}>
            <img
              src={heroIllustration}
              alt="Volunteers distributing food to recipients in need"
              style={{
                width: '100%',
                borderRadius: 28,
                boxShadow: '0 32px 80px rgba(245,180,0,0.22), 0 8px 32px rgba(0,0,0,0.08)',
                display: 'block',
              }}
            />

            {/* Floating meals count pill */}
            <div
              style={{
                position: 'absolute',
                bottom: -20,
                left: -20,
                background: 'white',
                borderRadius: 18,
                padding: '14px 20px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #F5B400, #FF9500)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  flexShrink: 0,
                }}
              >
                🍲
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 900,
                    fontSize: 20,
                    color: '#1F2937',
                    fontFamily: 'Outfit, sans-serif',
                    lineHeight: 1,
                  }}
                >
                  10,000+
                </div>
                <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 500, marginTop: 2 }}>
                  Meals Donated
                </div>
              </div>
            </div>

            {/* Zero Waste pill */}
            <div
              style={{
                position: 'absolute',
                top: -16,
                right: -16,
                background: '#16A34A',
                color: 'white',
                borderRadius: 14,
                padding: '9px 18px',
                fontSize: 13,
                fontWeight: 700,
                boxShadow: '0 6px 20px rgba(22,163,74,0.32)',
                whiteSpace: 'nowrap',
              }}
            >
              🌱 Zero Waste
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
