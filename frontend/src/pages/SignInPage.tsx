import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AuthLayout from '../components/AuthLayout';
import { authAPI } from '../services/api';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setApiError('');
    setLoading(true);
    try {
      const res = await authAPI.login(data.email, data.password);
      // Handle PENDING accounts — still return token, just warn
      if (res.status === 'PENDING') {
        setApiError("Your account is pending admin approval. You'll be notified within 24-48 hours.");
        authAPI.logout(); // clear the stored token
        return;
      }
      // Role-based redirect
      const role: string = res.role;
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'DONOR') navigate('/donor/dashboard');
      else if (role === 'RECEIVER') navigate('/receiver/dashboard');
      else if (role === 'VOLUNTEER') navigate('/volunteer/dashboard');
      else navigate('/');
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setApiError(detail || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout maxWidth={480}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, margin: '0 auto 20px', boxShadow: '0 4px 12px rgba(245,159,11,0.2)' }}>
          🔐
        </div>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#1C1917', margin: '0 0 8px' }}>
          Welcome back
        </h1>
        <p style={{ color: '#78716C', fontSize: 15, margin: 0 }}>
          Sign in to your FoodShare account
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Email */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#374151', marginBottom: 7 }}>
            Email Address
          </label>
          <input
            {...register('email')}
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            style={{
              width: '100%', padding: '13px 16px', borderRadius: 12, fontSize: 15,
              border: `2px solid ${errors.email ? '#EF4444' : '#E5E7EB'}`,
              outline: 'none', background: '#FAFAFA', color: '#1F2937',
              fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
              transition: 'all 0.2s',
            }}
            onFocus={e => { e.target.style.borderColor = '#F59E0B'; e.target.style.background = '#FFFFFF'; e.target.style.boxShadow = '0 0 0 4px rgba(245,159,11,0.08)'; }}
            onBlur={e => { e.target.style.borderColor = errors.email ? '#EF4444' : '#E5E7EB'; e.target.style.background = '#FAFAFA'; e.target.style.boxShadow = 'none'; }}
          />
          {errors.email && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 5, fontWeight: 500 }}>⚠ {errors.email.message}</p>}
        </div>

        {/* Password */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
            <label style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Password</label>
            <Link to="/forgot-password" style={{ fontSize: 13, color: '#F59E0B', fontWeight: 600, textDecoration: 'none' }}>
              Forgot password?
            </Link>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              {...register('password')}
              type={showPwd ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              style={{
                width: '100%', padding: '13px 48px 13px 16px', borderRadius: 12, fontSize: 15,
                border: `2px solid ${errors.password ? '#EF4444' : '#E5E7EB'}`,
                outline: 'none', background: '#FAFAFA', color: '#1F2937',
                fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
                transition: 'all 0.2s',
              }}
              onFocus={e => { e.target.style.borderColor = '#F59E0B'; e.target.style.background = '#FFFFFF'; e.target.style.boxShadow = '0 0 0 4px rgba(245,159,11,0.08)'; }}
              onBlur={e => { e.target.style.borderColor = errors.password ? '#EF4444' : '#E5E7EB'; e.target.style.background = '#FAFAFA'; e.target.style.boxShadow = 'none'; }}
            />
            <button type="button" onClick={() => setShowPwd(p => !p)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', fontSize: 18, padding: 4 }}>
              {showPwd ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.password && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 5, fontWeight: 500 }}>⚠ {errors.password.message}</p>}
        </div>

        {/* API Error */}
        {apiError && (
          <div style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
            <p style={{ color: '#DC2626', fontSize: 13, margin: 0, lineHeight: 1.6 }}>⚠️ {apiError}</p>
          </div>
        )}

        {/* Submit */}
        <button type="submit" disabled={loading} style={{
          width: '100%', padding: '15px', borderRadius: 12, border: 'none',
          background: loading ? '#FDE68A' : 'linear-gradient(135deg,#F59E0B,#FF9500)',
          color: '#1C1917', fontWeight: 800, fontSize: 16, cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'Inter, sans-serif', letterSpacing: '0.01em',
          boxShadow: loading ? 'none' : '0 4px 20px rgba(245,159,11,0.4)',
          transition: 'all 0.2s', marginBottom: 20,
        }}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(245,159,11,0.5)'; } }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(245,159,11,0.4)'; }}
        >
          {loading ? '⏳  Signing in...' : 'Sign In →'}
        </button>
      </form>

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1, height: 1, background: '#F3F4F6' }} />
        <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>or</span>
        <div style={{ flex: 1, height: 1, background: '#F3F4F6' }} />
      </div>

      {/* Create account */}
      <Link to="/signup" style={{
        display: 'block', textAlign: 'center', padding: '13px', borderRadius: 12,
        border: '2px solid #E5E7EB', color: '#1C1917', fontWeight: 700, fontSize: 15,
        textDecoration: 'none', transition: 'all 0.2s', background: '#FAFAFA',
      }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#F59E0B'; e.currentTarget.style.background = '#FFFBEB'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.background = '#FAFAFA'; }}
      >
        Create a new account
      </Link>

      {/* Admin hint */}
      <div style={{ marginTop: 20, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '10px 14px', textAlign: 'center' }}>
        <p style={{ fontSize: 12, color: '#92400E', margin: 0, lineHeight: 1.6 }}>
          🎭 <strong>Demo:</strong> Sign in as <strong>Donor</strong>, <strong>Receiver</strong>, <strong>Volunteer</strong>, or <strong>Admin</strong>
        </p>
      </div>
    </AuthLayout>
  );
};

export default SignInPage;
