import React, { useEffect, useRef, useState } from 'react';

const features = [
  {
    icon: '🔗',
    title: 'Connect Donors & NGOs',
    description: 'Bridge the gap between surplus food sources and charitable organizations with real-time matching technology.',
    color: '#F5B400',
    bg: '#FFF8E7',
  },
  {
    icon: '♻️',
    title: 'Reduce Food Wastage',
    description: 'Transform surplus food from restaurants, hotels, and events into nutrition for people in need.',
    color: '#16A34A',
    bg: '#F0FDF4',
  },
  {
    icon: '🤝',
    title: 'Support Communities',
    description: 'Empower communities facing food insecurity through a trusted network of donors and receivers.',
    color: '#3B82F6',
    bg: '#EFF6FF',
  },
  {
    icon: '🌱',
    title: 'Sustainable Management',
    description: 'Promote responsible food consumption aligned with UN SDG 12.3 for a sustainable future.',
    color: '#8B5CF6',
    bg: '#F5F3FF',
  },
];

const AboutSection: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.12 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      style={{ background: 'white', padding: '100px 0' }}
      ref={ref}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>

        {/* ===== WHO WE ARE ===== */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 64,
            flexWrap: 'wrap',
            marginBottom: 96,
          }}
        >
          {/* Left text */}
          <div
            style={{
              flex: '1 1 420px',
              minWidth: 0,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(-40px)',
              transition: 'all 0.7s ease',
            }}
          >
            {/* Badge */}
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
                marginBottom: 18,
              }}
            >
              <span>👋</span> About Us
            </div>

            <h2
              style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 800,
                fontSize: 'clamp(30px, 4vw, 44px)',
                color: '#1F2937',
                lineHeight: 1.15,
                marginBottom: 16,
              }}
            >
              Who We Are
            </h2>

            {/* Divider */}
            <div
              style={{
                width: 56,
                height: 4,
                background: 'linear-gradient(90deg, #F5B400, #FF9500)',
                borderRadius: 2,
                marginBottom: 24,
              }}
            />

            <p style={{ fontSize: 16, color: '#4B5563', lineHeight: 1.85, marginBottom: 18 }}>
              We are a food redistribution platform dedicated to reducing food waste and fighting
              hunger across India.
            </p>
            <p style={{ fontSize: 16, color: '#4B5563', lineHeight: 1.85, marginBottom: 18 }}>
              Our website creates a bridge between food donors and food receivers. Donors can
              quickly post surplus food details, while registered NGOs and charitable organizations
              can view available food and arrange collection.
            </p>
            <p style={{ fontSize: 16, color: '#4B5563', lineHeight: 1.85 }}>
              By using technology to connect people, we help ensure that good food reaches people
              instead of landfills.
            </p>
          </div>

          {/* Right visual */}
          <div
            style={{
              flex: '1 1 340px',
              minWidth: 0,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateX(0)' : 'translateX(40px)',
              transition: 'all 0.7s ease 0.2s',
            }}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #FFF8E7, #FFF0B3)',
                borderRadius: 28,
                padding: 36,
                border: '2px solid rgba(245,180,0,0.2)',
              }}
            >
              <div style={{ fontSize: 56, textAlign: 'center', marginBottom: 24 }}>🌾</div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                  marginBottom: 18,
                }}
              >
                {[
                  { icon: '🏪', label: 'Restaurants' },
                  { icon: '🏠', label: 'Households' },
                  { icon: '🎪', label: 'Events' },
                  { icon: '🏨', label: 'Hotels' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="hover-card"
                    style={{
                      background: 'white',
                      borderRadius: 16,
                      padding: '16px 12px',
                      textAlign: 'center',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                    }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 6 }}>{item.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{item.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ textAlign: 'center', fontSize: 24, color: '#F5B400', marginBottom: 18, fontWeight: 700 }}>
                ↓ FoodShare Platform ↓
              </div>

              <div
                style={{
                  background: 'white',
                  borderRadius: 16,
                  padding: '16px 12px',
                  textAlign: 'center',
                  boxShadow: '0 4px 20px rgba(245,180,0,0.18)',
                  border: '2px solid rgba(245,180,0,0.3)',
                }}
              >
                <span style={{ fontSize: 28 }}>🏛️</span>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#1F2937', marginTop: 6 }}>
                  NGOs, Orphanages & Shelters
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== WHAT WE DO ===== */}
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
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
            <span>⚡</span> Our Impact
          </div>
          <h2
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(28px, 4vw, 42px)',
              color: '#1F2937',
              marginBottom: 8,
            }}
          >
            What We Do
          </h2>
          <div
            style={{
              width: 56,
              height: 4,
              background: 'linear-gradient(90deg, #F5B400, #FF9500)',
              borderRadius: 2,
              margin: '0 auto',
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 24,
          }}
        >
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="hover-card"
              style={{
                background: 'white',
                borderRadius: 20,
                padding: 28,
                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                borderTop: `4px solid ${feature.color}`,
                textAlign: 'center',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(30px)',
                transition: `all 0.6s ease ${0.05 + i * 0.1}s`,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: feature.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 30,
                  margin: '0 auto 16px',
                  border: `2px solid ${feature.color}25`,
                }}
              >
                {feature.icon}
              </div>
              <h3
                style={{
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 700,
                  fontSize: 17,
                  color: '#1F2937',
                  marginBottom: 10,
                }}
              >
                {feature.title}
              </h3>
              <p style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.7 }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
