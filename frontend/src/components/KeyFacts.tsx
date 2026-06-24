import React, { useEffect, useRef, useState } from 'react';

const facts = [
  {
    icon: '👥',
    number: '195 Million',
    label: 'People',
    description: 'Estimated undernourished people in India',
    color: '#F5B400',
    bg: '#FFF8E7',
  },
  {
    icon: '🌾',
    number: '80 Million',
    label: 'Tonnes',
    description: 'Food wasted annually in India',
    color: '#EF4444',
    bg: '#FEF2F2',
  },
  {
    icon: '💡',
    number: 'One Solution',
    label: '',
    description: 'Efficient food redistribution to end hunger',
    color: '#16A34A',
    bg: '#F0FDF4',
  },
];

const KeyFacts: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section style={{ background: '#FAFAFA', padding: '96px 0' }} ref={ref}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: 'rgba(245,180,0,0.12)',
              border: '1px solid rgba(245,180,0,0.3)',
              color: '#92400E',
              fontWeight: 600,
              fontSize: 13,
              padding: '6px 16px',
              borderRadius: 50,
              marginBottom: 16,
            }}
          >
            <span>📊</span> The Reality
          </div>
          <h2
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(28px, 4vw, 44px)',
              color: '#1F2937',
              marginBottom: 12,
            }}
          >
            Key Facts
          </h2>
          <div
            style={{
              width: 56,
              height: 4,
              background: 'linear-gradient(90deg, #F5B400, #FF9500)',
              borderRadius: 2,
              margin: '0 auto 16px',
            }}
          />
          <p style={{ fontSize: 17, color: '#6B7280', maxWidth: 500, margin: '0 auto' }}>
            Understanding the scale of food waste and hunger in India
          </p>
        </div>

        {/* Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: 24,
          }}
        >
          {facts.map((fact, i) => (
            <div
              key={fact.number + i}
              className="hover-card"
              style={{
                background: 'white',
                borderRadius: 20,
                padding: 32,
                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                border: `1px solid ${fact.color}22`,
                position: 'relative',
                overflow: 'hidden',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(30px)',
                transition: `all 0.6s ease ${i * 0.15}s`,
              }}
            >
              {/* Background accent */}
              <div
                style={{
                  position: 'absolute',
                  top: -30,
                  right: -30,
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: `${fact.color}0D`,
                  pointerEvents: 'none',
                }}
              />

              {/* Icon */}
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: fact.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 30,
                  marginBottom: 20,
                  border: `2px solid ${fact.color}28`,
                }}
              >
                {fact.icon}
              </div>

              {/* Number */}
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 900,
                  color: fact.color,
                  fontFamily: 'Outfit, sans-serif',
                  lineHeight: 1,
                  marginBottom: 4,
                }}
              >
                {fact.number}
              </div>

              {fact.label && (
                <div style={{ fontSize: 16, fontWeight: 700, color: '#374151', marginBottom: 10 }}>
                  {fact.label}
                </div>
              )}

              <p style={{ fontSize: 15, color: '#6B7280', lineHeight: 1.65, margin: 0 }}>
                {fact.description}
              </p>

              {/* Bottom bar */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: `linear-gradient(90deg, ${fact.color}, ${fact.color}70)`,
                  borderRadius: '0 0 20px 20px',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default KeyFacts;
