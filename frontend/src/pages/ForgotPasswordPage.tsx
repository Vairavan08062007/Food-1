import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AuthLayout from '../components/AuthLayout';
import { authAPI } from '../services/api';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});
type FormData = z.infer<typeof schema>;

const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [devToken, setDevToken] = useState('');

  const { register, handleSubmit, formState: { errors }, getValues } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setApiError('');
    setLoading(true);
    try {
      const res = await authAPI.forgotPassword(data.email);
      if (res.reset_token) setDevToken(res.reset_token);
      setSent(true);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setApiError(detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout maxWidth={460}>
      {!sent ? (
        <>
          <Link to="/signin" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#78716C', fontSize: 13, textDecoration: 'none', marginBottom: 28, fontWeight: 600, padding: '6px 12px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E5E7EB' }}>
            ← Back to Sign In
          </Link>

          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, margin: '0 auto 20px', boxShadow: '0 4px 12px rgba(245,159,11,0.2)' }}>
              🔑
            </div>
            <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 8px' }}>
              Forgot password?
            </h1>
            <p style={{ color: '#78716C', fontSize: 14, margin: 0, lineHeight: 1.6 }}>
              No worries. Enter your email and we'll send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#374151', marginBottom: 7 }}>Email Address</label>
              <input
                {...register('email')}
                type="email" placeholder="you@example.com"
                style={{ width: '100%', padding: '13px 16px', borderRadius: 12, fontSize: 15, border: `2px solid ${errors.email ? '#EF4444' : '#E5E7EB'}`, outline: 'none', background: '#FAFAFA', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' as const, transition: 'all 0.2s' }}
                onFocus={e => { e.target.style.borderColor = '#F59E0B'; e.target.style.background = '#FFF'; e.target.style.boxShadow = '0 0 0 4px rgba(245,159,11,0.08)'; }}
                onBlur={e => { e.target.style.borderColor = errors.email ? '#EF4444' : '#E5E7EB'; e.target.style.background = '#FAFAFA'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.email && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 5, fontWeight: 500 }}>⚠ {errors.email.message}</p>}
            </div>

            {apiError && (
              <div style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
                <p style={{ color: '#DC2626', fontSize: 13, margin: 0 }}>⚠️ {apiError}</p>
              </div>
            )}

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '15px', borderRadius: 12, border: 'none', background: loading ? '#FDE68A' : 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 800, fontSize: 16, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 20px rgba(245,159,11,0.4)', fontFamily: 'Inter, sans-serif' }}>
              {loading ? '⏳  Sending...' : 'Send Reset Link'}
            </button>
          </form>
        </>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, margin: '0 auto 24px', boxShadow: '0 8px 24px rgba(245,159,11,0.4)' }}>
            📧
          </div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 26, color: '#1C1917', marginBottom: 10 }}>
            Check your inbox
          </h2>
          <p style={{ color: '#78716C', fontSize: 14, lineHeight: 1.7, marginBottom: 28 }}>
            We sent a reset link to <strong style={{ color: '#1C1917' }}>{getValues('email')}</strong>. It expires in 1 hour.
          </p>

          {devToken && (
            <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: '14px 16px', marginBottom: 24, textAlign: 'left' }}>
              <p style={{ fontSize: 12, color: '#166534', fontWeight: 700, marginBottom: 6 }}>🛠️ Dev Mode – Reset Token:</p>
              <code style={{ fontSize: 11, color: '#166534', wordBreak: 'break-all', display: 'block', marginBottom: 6 }}>{devToken}</code>
              <Link to={`/reset-password/${devToken}`} style={{ fontSize: 12, color: '#F59E0B', fontWeight: 700, textDecoration: 'none' }}>
                → Click here to reset password
              </Link>
            </div>
          )}

          <Link to="/signin" style={{ display: 'block', padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 15, textDecoration: 'none', boxShadow: '0 4px 20px rgba(245,159,11,0.4)' }}>
            Back to Sign In
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
