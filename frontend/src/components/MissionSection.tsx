import React, { useEffect, useRef, useState } from 'react';

const goals = [
  { emoji: '🌱', text: 'Reduce food waste from hotels, restaurants, events, and households.' },
  { emoji: '🍲', text: 'Provide safe and nutritious food to orphanages, old-age homes, shelters, and NGOs.' },
  { emoji: '🤝', text: 'Build a trusted network of donors and receivers.' },
  { emoji: '🌍', text: 'Support Sustainable Development Goal (SDG) 12.3 by encouraging responsible consumption and reducing food waste.' },
];

const steps = [
  { icon: '🧑‍🍳', role: 'Donor', action: 'Posts surplus food with details, photos, and pickup location', color: '#F5B400' },
  { icon: '🏛️', role: 'Receiver', action: 'Views nearby food listings and accepts available donations', color: '#3B82F6' },
  { icon: '🚴', role: 'Volunteer', action: 'Picks up food from donor and delivers to receiver organization', color: '#16A34A' },
  { icon: '🛡️', role: 'Admin', action: 'Monitors all activities and ensures smooth platform operations', color: '#8B5CF6' },
];

const MissionSection: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* ===== MISSION SECTION ===== */}
      <section
        id="mission"
        style={{ background: '#FAFAFA', padding: '100px 0' }}
        ref={ref}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
          <div
            style={{
              display: 'flex',
              gap: 64,
              flexWrap: 'wrap',
              alignItems: 'flex-start',
            }}
          >
            {/* ===== LEFT: Mission & Goals ===== */}
            <div
              style={{
                flex: '1 1 420px',
                minWidth: 0,
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(30px)',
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
                <span>🎯</span> Our Purpose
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
                Our Mission
              </h2>

              <div
                style={{
                  width: 56,
                  height: 4,
                  background: 'linear-gradient(90deg, #F5B400, #FF9500)',
                  borderRadius: 2,
                  marginBottom: 24,
                }}
              />

              {/* Mission statement */}
              <div
                style={{
                  background: 'rgba(245,180,0,0.06)',
                  borderLeft: '4px solid #F5B400',
                  borderRadius: '0 14px 14px 0',
                  padding: '18px 22px',
                  marginBottom: 32,
                }}
              >
                <p style={{ fontSize: 17, color: '#374151', lineHeight: 1.8, fontWeight: 500, margin: 0 }}>
                  To create a hunger-free and waste-free society by connecting surplus food sources
                  with people in need.
                </p>
              </div>

              <h3
                style={{
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 700,
                  fontSize: 22,
                  color: '#1F2937',
                  marginBottom: 20,
                }}
              >
                Our Goals
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {goals.map((goal, i) => (
                  <div
                    key={i}
                    className="hover-card"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 16,
                      padding: '16px 20px',
                      background: 'white',
                      borderRadius: 16,
                      boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                      border: '1px solid rgba(245,180,0,0.12)',
                      opacity: visible ? 1 : 0,
                      transform: visible ? 'translateX(0)' : 'translateX(-20px)',
                      transition: `all 0.6s ease ${0.15 + i * 0.1}s`,
                    }}
                  >
                    <span style={{ fontSize: 26, flexShrink: 0, lineHeight: 1 }}>{goal.emoji}</span>
                    <p style={{ fontSize: 15, color: '#374151', lineHeight: 1.65, margin: 0 }}>
                      {goal.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* ===== RIGHT: How It Works ===== */}
            <div
              style={{
                flex: '1 1 380px',
                minWidth: 0,
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'all 0.7s ease 0.2s',
              }}
            >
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
                <span>⚙️</span> The Process
              </div>

              <h2
                style={{
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 800,
                  fontSize: 'clamp(28px, 4vw, 42px)',
                  color: '#1F2937',
                  lineHeight: 1.15,
                  marginBottom: 16,
                }}
              >
                How It Works
              </h2>

              <div
                style={{
                  width: 56,
                  height: 4,
                  background: 'linear-gradient(90deg, #F5B400, #FF9500)',
                  borderRadius: 2,
                  marginBottom: 32,
                }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {steps.map((item, i) => (
                  <div key={item.role} style={{ position: 'relative' }}>
                    <div
                      style={{
                        display: 'flex',
                        gap: 20,
                        alignItems: 'flex-start',
                        paddingBottom: 8,
                        opacity: visible ? 1 : 0,
                        transform: visible ? 'translateX(0)' : 'translateX(30px)',
                        transition: `all 0.6s ease ${0.3 + i * 0.12}s`,
                      }}
                    >
                      {/* Step number + connector */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                        <div
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: '50%',
                            background: `linear-gradient(135deg, ${item.color}, ${item.color}BB)`,
                            color: 'white',
                            fontWeight: 800,
                            fontSize: 18,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: 'Outfit, sans-serif',
                            boxShadow: `0 4px 16px ${item.color}40`,
                            flexShrink: 0,
                          }}
                        >
                          {i + 1}
                        </div>
                        {i < steps.length - 1 && (
                          <div
                            style={{
                              width: 2,
                              height: 32,
                              background: `linear-gradient(180deg, ${item.color}60, rgba(0,0,0,0.06))`,
                              marginTop: 4,
                            }}
                          />
                        )}
                      </div>

                      {/* Card */}
                      <div
                        style={{
                          flex: 1,
                          background: 'white',
                          borderRadius: 16,
                          padding: '16px 20px',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                          border: `1px solid ${item.color}20`,
                          marginBottom: i < steps.length - 1 ? 8 : 0,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 6,
                          }}
                        >
                          <span style={{ fontSize: 22 }}>{item.icon}</span>
                          <span
                            style={{
                              fontWeight: 700,
                              color: '#1F2937',
                              fontFamily: 'Outfit, sans-serif',
                              fontSize: 16,
                            }}
                          >
                            {item.role}
                          </span>
                        </div>
                        <p style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.65, margin: 0 }}>
                          {item.action}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== VISION QUOTE — compact professional banner ===== */}
      <section
        style={{
          background: 'linear-gradient(120deg, #F5B400 0%, #FF8C00 100%)',
          padding: '48px 24px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle background circles */}
        <div style={{ position: 'absolute', top: -60, left: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.07)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -60, right: -40, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />

        <div
          style={{
            maxWidth: 820,
            margin: '0 auto',
            textAlign: 'center',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
          }}
        >
          {/* Quote text */}
          <blockquote
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 'clamp(20px, 3.5vw, 32px)',
              fontWeight: 800,
              color: 'white',
              lineHeight: 1.4,
              margin: 0,
              textShadow: '0 1px 12px rgba(0,0,0,0.12)',
              letterSpacing: '-0.3px',
            }}
          >
            "A future where no edible food is wasted and no person goes hungry."
          </blockquote>

          {/* Divider + attribution in one row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 4 }}>
            <div style={{ width: 32, height: 2, background: 'rgba(255,255,255,0.5)', borderRadius: 1 }} />
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontStyle: 'italic', fontWeight: 500, margin: 0 }}>
              FoodShare Vision Statement
            </p>
            <div style={{ width: 32, height: 2, background: 'rgba(255,255,255,0.5)', borderRadius: 1 }} />
          </div>
        </div>
      </section>
    </>
  );
};

export default MissionSection;
