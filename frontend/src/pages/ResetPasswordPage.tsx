import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import AuthLayout from '../components/AuthLayout';
import { authAPI } from '../services/api';

const schema = z.object({
  newPassword: z.string().min(8, 'Minimum 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});
type FormData = z.infer<typeof schema>;

const ResetPasswordPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    if (!token) return;
    setApiError('');
    setLoading(true);
    try {
      await authAPI.resetPassword(token, data.newPassword, data.confirmPassword);
      setSuccess(true);
      setTimeout(() => navigate('/signin'), 3000);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setApiError(detail || 'Invalid or expired token. Please request a new link.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (hasError: boolean) => ({
    width: '100%', padding: '14px 16px', borderRadius: 12, fontSize: 15,
    border: `2px solid ${hasError ? '#EF4444' : '#E5E7EB'}`, outline: 'none',
    background: '#FAFAFA', color: '#1F2937', fontFamily: 'Inter, sans-serif',
    boxSizing: 'border-box' as const, paddingRight: 48,
  });

  return (
    <AuthLayout>
      <div>
        <Link to="/signin" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#78716C', fontSize: 14, textDecoration: 'none', marginBottom: 32, fontWeight: 500 }}>
          ← Back to Sign In
        </Link>

        {success ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>✅</div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', marginBottom: 12 }}>
              Password Reset!
            </h2>
            <p style={{ color: '#78716C', fontSize: 15, lineHeight: 1.7 }}>
              Your password has been changed. Redirecting to sign in...
            </p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 36 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
              <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 32, color: '#1C1917', marginBottom: 8 }}>
                Set new password
              </h1>
              <p style={{ color: '#78716C', fontSize: 15 }}>Must be at least 8 characters.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {(['newPassword', 'confirmPassword'] as const).map(field => (
                <div key={field}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#374151', marginBottom: 6 }}>
                    {field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      {...register(field)}
                      type={showPwd ? 'text' : 'password'}
                      placeholder={field === 'newPassword' ? 'Min. 8 characters' : 'Re-enter password'}
                      style={inputStyle(!!errors[field])}
                      onFocus={e => { e.target.style.borderColor = '#F59E0B'; e.target.style.background = '#FFFFFF'; }}
                      onBlur={e => { e.target.style.borderColor = errors[field] ? '#EF4444' : '#E5E7EB'; e.target.style.background = '#FAFAFA'; }}
                    />
                    {field === 'newPassword' && (
                      <button type="button" onClick={() => setShowPwd(p => !p)}
                        style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#9CA3AF' }}>
                        {showPwd ? '🙈' : '👁️'}
                      </button>
                    )}
                  </div>
                  {errors[field] && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors[field]?.message}</p>}
                </div>
              ))}

              {apiError && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '12px 16px' }}>
                  <p style={{ color: '#DC2626', fontSize: 13, margin: 0 }}>{apiError}</p>
                </div>
              )}

              <button type="submit" disabled={loading} style={{
                padding: '15px', borderRadius: 12, border: 'none',
                background: loading ? '#FDE68A' : 'linear-gradient(135deg,#F59E0B,#FF9500)',
                color: '#1C1917', fontWeight: 700, fontSize: 16, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(245,159,11,0.35)', fontFamily: 'Inter, sans-serif',
              }}>
                {loading ? '⏳ Resetting...' : 'Reset Password'}
              </button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
