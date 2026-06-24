import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import SignupProgress from '../../components/SignupProgress';
import { useSignup } from '../../context/SignupContext';
import type { Role } from '../../types/auth.types';

const ROLES: { value: Role; icon: string; label: string; sub: string; color: string; bg: string; border: string }[] = [
  { value: 'DONOR', icon: '🍱', label: 'Donor', sub: 'Hotel / Restaurant / Individual / Event Organizer', color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
  { value: 'RECEIVER', icon: '🏛️', label: 'Receiver', sub: 'NGO / Orphanage / Old Age Home / Shelter', color: '#059669', bg: '#F0FDF4', border: '#A7F3D0' },
  { value: 'VOLUNTEER', icon: '🚴', label: 'Volunteer', sub: 'Student / Public / Delivery Support', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
];

const RoleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setRole } = useSignup();

  const handleContinue = () => {
    if (state.role) navigate('/signup/account');
  };

  return (
    <AuthLayout maxWidth={560}>
      <SignupProgress currentStep={1} />

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#1C1917', margin: '0 0 8px' }}>
          How do you want to participate?
        </h1>
        <p style={{ color: '#78716C', fontSize: 15, margin: 0 }}>
          Choose your role to get started with FoodShare.
        </p>
      </div>

      {/* Role Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
        {ROLES.map(r => {
          const selected = state.role === r.value;
          return (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              style={{
                display: 'flex', alignItems: 'center', gap: 18,
                padding: '18px 22px', borderRadius: 16, textAlign: 'left', cursor: 'pointer',
                border: `2px solid ${selected ? r.color : '#E5E7EB'}`,
                background: selected ? r.bg : '#FAFAFA',
                boxShadow: selected ? `0 4px 20px ${r.color}18` : '0 1px 3px rgba(0,0,0,0.04)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => { if (!selected) { e.currentTarget.style.borderColor = r.border; e.currentTarget.style.background = r.bg; e.currentTarget.style.boxShadow = `0 4px 16px ${r.color}10`; } }}
              onMouseLeave={e => { if (!selected) { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.background = '#FAFAFA'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; } }}
            >
              {/* Icon */}
              <div style={{
                width: 58, height: 58, borderRadius: 16, flexShrink: 0,
                background: selected ? `${r.color}18` : '#F3F4F6',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
                transition: 'all 0.2s', border: selected ? `1.5px solid ${r.border}` : '1.5px solid transparent',
              }}>
                {r.icon}
              </div>

              {/* Text */}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 17, color: selected ? r.color : '#1F2937', marginBottom: 3 }}>
                  {r.label}
                </div>
                <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.4 }}>
                  {r.sub}
                </div>
              </div>

              {/* Radio indicator */}
              <div style={{
                width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                border: `2.5px solid ${selected ? r.color : '#D1D5DB'}`,
                background: selected ? r.color : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
              }}>
                {selected && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Continue button */}
      <button
        onClick={handleContinue}
        disabled={!state.role}
        style={{
          width: '100%', padding: '15px', borderRadius: 12, border: 'none',
          background: state.role ? 'linear-gradient(135deg,#F59E0B,#FF9500)' : '#F3F4F6',
          color: state.role ? '#1C1917' : '#9CA3AF',
          fontWeight: 800, fontSize: 16, cursor: state.role ? 'pointer' : 'not-allowed',
          boxShadow: state.role ? '0 4px 20px rgba(245,159,11,0.4)' : 'none',
          transition: 'all 0.2s', fontFamily: 'Inter, sans-serif', marginBottom: 20,
          letterSpacing: '0.01em',
        }}
        onMouseEnter={e => { if (state.role) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(245,159,11,0.5)'; } }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = state.role ? '0 4px 20px rgba(245,159,11,0.4)' : 'none'; }}
      >
        {state.role ? `Continue as ${ROLES.find(r => r.value === state.role)?.label} →` : 'Select a role to continue'}
      </button>

      <p style={{ textAlign: 'center', fontSize: 14, color: '#78716C', margin: 0 }}>
        Already have an account?{' '}
        <Link to="/signin" style={{ color: '#F59E0B', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
      </p>
    </AuthLayout>
  );
};

export default RoleSelectionPage;
