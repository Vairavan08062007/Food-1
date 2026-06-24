import React from 'react';

const STEPS = [
  { label: 'Role', icon: '👤' },
  { label: 'Account', icon: '🔑' },
  { label: 'Details', icon: '📋' },
  { label: 'Documents', icon: '📄' },
  { label: 'Done', icon: '✅' },
];

interface SignupProgressProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
}

const SignupProgress: React.FC<SignupProgressProps> = ({ currentStep }) => {
  return (
    <div style={{ marginBottom: 36 }}>
      {/* Step heading */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
          Step {currentStep} of 5
        </p>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#F59E0B', margin: 0 }}>
          {STEPS[currentStep - 1].label}
        </p>
      </div>

      {/* Progress bar track */}
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <div style={{ height: 6, background: '#F3F4F6', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${((currentStep - 1) / 4) * 100}%`,
            background: 'linear-gradient(90deg, #F59E0B, #FF9500)',
            borderRadius: 99,
            transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
          }} />
        </div>
      </div>

      {/* Step dots row */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {STEPS.map((step, i) => {
          const s = i + 1;
          const done = s < currentStep;
          const active = s === currentStep;

          return (
            <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
              {/* Circle */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 13, transition: 'all 0.3s ease',
                background: done ? '#F59E0B' : active ? '#1C1917' : '#F9FAFB',
                color: done ? '#FFFFFF' : active ? '#F59E0B' : '#D1D5DB',
                border: done ? '2px solid #F59E0B' : active ? '2px solid #1C1917' : '2px solid #E5E7EB',
                boxShadow: active ? '0 0 0 5px rgba(245,159,11,0.12), 0 4px 12px rgba(245,159,11,0.2)' : done ? '0 2px 8px rgba(245,159,11,0.25)' : 'none',
              }}>
                {done ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7L6 11L12 3" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <span style={{ fontSize: active ? 14 : 12 }}>{s}</span>
                )}
              </div>

              {/* Label */}
              <span style={{
                fontSize: 11, fontWeight: active ? 700 : done ? 600 : 500,
                color: active ? '#1C1917' : done ? '#6B7280' : '#9CA3AF',
                letterSpacing: '0.02em', whiteSpace: 'nowrap',
              }}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SignupProgress;
