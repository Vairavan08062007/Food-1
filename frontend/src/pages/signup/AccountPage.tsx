import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AuthLayout from '../../components/AuthLayout';
import SignupProgress from '../../components/SignupProgress';
import { useSignup } from '../../context/SignupContext';
import type { AccountData } from '../../types/auth.types';

const schema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const ROLE_LABELS: Record<string, { label: string; color: string; bg: string; border: string }> = {
  DONOR:     { label: '🍱 Donor',     color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
  RECEIVER:  { label: '🏛️ Receiver',  color: '#059669', bg: '#F0FDF4', border: '#A7F3D0' },
  VOLUNTEER: { label: '🚴 Volunteer', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' },
};

const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, setAccount } = useSignup();
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Guard: redirect if no role selected
  React.useEffect(() => {
    if (!state.role) navigate('/signup');
  }, [state.role, navigate]);

  // ─── keepData: coming back from email-conflict error ───────────────────────
  // Pre-fill everything EXCEPT email so user only types a new email.
  // Otherwise (fresh visit) start with completely empty form.
  const keepData = (location.state as { keepData?: boolean } | null)?.keepData === true;

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: keepData
      ? {
          fullName: state.account.fullName,
          email: '',           // ← Only email is cleared
          phone: state.account.phone,
          password: state.account.password,
          confirmPassword: state.account.confirmPassword,
        }
      : {
          fullName: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
        },
  });

  const pwd = watch('password', '');

  const onSubmit = (data: FormData) => {
    setAccount(data as AccountData);
    navigate('/signup/details');
  };

  const roleCfg = state.role ? ROLE_LABELS[state.role] : null;

  // Password strength indicator
  const strength = [
    pwd.length >= 8,
    /[A-Z]/.test(pwd),
    /[0-9]/.test(pwd),
    /[^A-Za-z0-9]/.test(pwd),
  ];
  const strengthScore = strength.filter(Boolean).length;
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strengthScore];
  const strengthColor = ['', '#EF4444', '#F59E0B', '#10B981', '#059669'][strengthScore];

  const inputStyle = (hasError: boolean): React.CSSProperties => ({
    width: '100%',
    padding: '13px 16px',
    borderRadius: 12,
    fontSize: 15,
    border: `2px solid ${hasError ? '#EF4444' : '#E5E7EB'}`,
    outline: 'none',
    background: '#FAFAFA',
    color: '#1F2937',
    fontFamily: 'Inter, sans-serif',
    boxSizing: 'border-box',
    transition: 'all 0.2s',
  });

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontWeight: 600,
    fontSize: 13,
    color: '#374151',
    marginBottom: 6,
  };

  const errStyle: React.CSSProperties = {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    fontWeight: 500,
  };

  const onFocusInput = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = '#F59E0B';
    e.target.style.boxShadow = '0 0 0 4px rgba(245,159,11,0.1)';
    e.target.style.background = '#FFFFFF';
  };
  const onBlurInput = (hasError: boolean) => (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.style.borderColor = hasError ? '#EF4444' : '#E5E7EB';
    e.target.style.boxShadow = 'none';
    e.target.style.background = '#FAFAFA';
  };

  return (
    <AuthLayout maxWidth={580}>
      <SignupProgress currentStep={2} />

      {/* Role badge */}
      {roleCfg && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: roleCfg.bg, border: `1px solid ${roleCfg.border}`, borderRadius: 50, padding: '5px 16px', marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: roleCfg.color, fontWeight: 700 }}>Registering as {roleCfg.label}</span>
        </div>
      )}

      {/* Change email banner — shown when coming back from email conflict */}
      {keepData && (
        <div style={{ background: '#FFF7ED', border: '1.5px solid #FED7AA', borderRadius: 12, padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>✏️</span>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#C2410C', margin: '0 0 2px' }}>Email already taken</p>
            <p style={{ fontSize: 12, color: '#EA580C', margin: 0, lineHeight: 1.5 }}>
              Your name, phone, and password are saved. Just enter a <strong>new email address</strong> below.
            </p>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 26, color: '#1C1917', marginBottom: 6 }}>
          {keepData ? 'Change Your Email' : 'Account Information'}
        </h1>
        <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>
          {keepData
            ? 'All other details are saved. Enter a unique email to complete registration.'
            : 'Create your FoodShare login credentials. Each email can only be registered once.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Full Name */}
        <div>
          <label style={labelStyle}>Full Name <span style={{ color: '#EF4444' }}>*</span></label>
          <input
            {...register('fullName')}
            type="text"
            placeholder="Your full legal name"
            style={inputStyle(!!errors.fullName)}
            onFocus={onFocusInput}
            onBlur={onBlurInput(!!errors.fullName)}
          />
          {errors.fullName && <p style={errStyle}>⚠ {errors.fullName.message}</p>}
        </div>

        {/* Email (highlighted if keepData) + Phone grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label style={{ ...labelStyle, color: keepData ? '#C2410C' : '#374151' }}>
              Email Address <span style={{ color: '#EF4444' }}>*</span>
              {keepData && <span style={{ fontSize: 11, fontWeight: 700, color: '#F59E0B', marginLeft: 6, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 4, padding: '1px 6px' }}>Change this</span>}
            </label>
            <input
              {...register('email')}
              type="email"
              placeholder="Enter a new email"
              autoComplete="off"
              autoFocus={keepData}
              style={{
                ...inputStyle(!!errors.email),
                borderColor: keepData ? '#FDBA74' : (errors.email ? '#EF4444' : '#E5E7EB'),
                background: keepData ? '#FFF7ED' : '#FAFAFA',
                boxShadow: keepData ? '0 0 0 3px rgba(251,146,60,0.12)' : 'none',
              }}
              onFocus={onFocusInput}
              onBlur={onBlurInput(!!errors.email)}
            />
            {errors.email && <p style={errStyle}>⚠ {errors.email.message}</p>}
          </div>
          <div>
            <label style={labelStyle}>Mobile Number <span style={{ color: '#EF4444' }}>*</span></label>
            <input
              {...register('phone')}
              type="tel"
              placeholder="10-digit number"
              autoComplete="off"
              style={inputStyle(!!errors.phone)}
              onFocus={onFocusInput}
              onBlur={onBlurInput(!!errors.phone)}
            />
            {errors.phone && <p style={errStyle}>⚠ {errors.phone.message}</p>}
          </div>
        </div>

        {/* Password */}
        <div>
          <label style={labelStyle}>Password <span style={{ color: '#EF4444' }}>*</span></label>
          <div style={{ position: 'relative' }}>
            <input
              {...register('password')}
              type={showPwd ? 'text' : 'password'}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              autoComplete="new-password"
              style={{ ...inputStyle(!!errors.password), paddingRight: 48 }}
              onFocus={onFocusInput}
              onBlur={onBlurInput(!!errors.password)}
            />
            <button type="button" onClick={() => setShowPwd(p => !p)}
              style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#9CA3AF', padding: 4 }}>
              {showPwd ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p style={errStyle}>⚠ {errors.password.message}</p>}

          {/* Strength bar */}
          {pwd.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                {[0, 1, 2, 3].map(i => (
                  <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i < strengthScore ? strengthColor : '#E5E7EB', transition: 'background 0.3s' }} />
                ))}
              </div>
              <p style={{ fontSize: 11, color: strengthColor, fontWeight: 700, margin: 0 }}>{strengthLabel}</p>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label style={labelStyle}>Confirm Password <span style={{ color: '#EF4444' }}>*</span></label>
          <div style={{ position: 'relative' }}>
            <input
              {...register('confirmPassword')}
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              style={{ ...inputStyle(!!errors.confirmPassword), paddingRight: 48 }}
              onFocus={onFocusInput}
              onBlur={onBlurInput(!!errors.confirmPassword)}
            />
            <button type="button" onClick={() => setShowConfirm(p => !p)}
              style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#9CA3AF', padding: 4 }}>
              {showConfirm ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.confirmPassword && <p style={errStyle}>⚠ {errors.confirmPassword.message}</p>}
        </div>

        {/* Info box — only on fresh form */}
        {!keepData && (
          <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 10, padding: '10px 14px', display: 'flex', gap: 10 }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>ℹ️</span>
            <p style={{ fontSize: 12, color: '#0369A1', margin: 0, lineHeight: 1.6 }}>
              Each email can only be registered <strong>once</strong> across all roles. If you already have an account,{' '}
              <Link to="/signin" style={{ color: '#F59E0B', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link> instead.
            </p>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button
            type="button"
            onClick={() => navigate(keepData ? '/signup' : '/signup')}
            style={{ flex: 1, padding: '14px', borderRadius: 12, border: '2px solid #E5E7EB', background: 'white', color: '#374151', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            ← Back
          </button>
          <button
            type="submit"
            style={{ flex: 2, padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 16px rgba(245,159,11,0.35)', fontFamily: 'Inter, sans-serif' }}>
            {keepData ? 'Continue with New Email →' : 'Continue →'}
          </button>
        </div>
      </form>

      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#78716C' }}>
        Already have an account?{' '}
        <Link to="/signin" style={{ color: '#F59E0B', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
      </p>
    </AuthLayout>
  );
};

export default AccountPage;
