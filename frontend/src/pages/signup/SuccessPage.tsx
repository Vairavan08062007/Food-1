import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import SignupProgress from '../../components/SignupProgress';
import { useSignup } from '../../context/SignupContext';
import { authAPI } from '../../services/api';

const SuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, resetSignup } = useSignup();
  const [status, setStatus] = useState<'submitting' | 'success' | 'error'>('submitting');
  const [errorMsg, setErrorMsg] = useState('');

  // ─── Guard: prevent double-submit from React 18 StrictMode or fast navigation ───
  const hasSubmitted = useRef(false);

  useEffect(() => {
    if (!state.role || !state.account.email) {
      navigate('/signup');
      return;
    }
    // Only submit once — prevents React double-mount firing API twice
    if (!hasSubmitted.current) {
      hasSubmitted.current = true;
      submit();
    }
  }, []); // eslint-disable-line

  const submit = async () => {
    try {
      const fd = new FormData();
      const { account, details, files, role } = state;

      // Common account fields
      fd.append('full_name', account.fullName);
      fd.append('email', account.email);
      fd.append('phone_number', account.phone);
      fd.append('password', account.password);
      fd.append('confirm_password', account.confirmPassword);
      if (files.profileImage) fd.append('profile_image', files.profileImage);

      const d = details as Record<string, string | string[]>;

      if (role === 'DONOR') {
        const keys: [string, string][] = [
          ['donor_type', 'donorType'], ['organization_name', 'organizationName'],
          ['contact_person_name', 'contactPersonName'], ['alternate_phone', 'alternatePhone'],
          ['address', 'address'], ['city', 'city'], ['district', 'district'],
          ['state', 'state'], ['pincode', 'pincode'], ['latitude', 'latitude'],
          ['longitude', 'longitude'], ['food_license_number', 'foodLicenseNumber'],
          ['description', 'description'],
        ];
        keys.forEach(([api, local]) => { if (d[local]) fd.append(api, String(d[local])); });
        await authAPI.registerDonor(fd);
      } else if (role === 'RECEIVER') {
        const keys: [string, string][] = [
          ['organization_type', 'organizationType'], ['organization_name', 'organizationName'],
          ['registration_number', 'registrationNumber'], ['contact_person_name', 'contactPersonName'],
          ['designation', 'designation'], ['alternate_phone', 'alternatePhone'],
          ['address', 'address'], ['city', 'city'], ['district', 'district'],
          ['state', 'state'], ['pincode', 'pincode'], ['latitude', 'latitude'],
          ['longitude', 'longitude'], ['people_served_per_day', 'peopleServedPerDay'],
          ['children_count', 'childrenCount'], ['adult_count', 'adultCount'],
          ['description', 'description'],
        ];
        keys.forEach(([api, local]) => { if (d[local]) fd.append(api, String(d[local])); });
        if (files.document) fd.append('proof_document', files.document);
        await authAPI.registerReceiver(fd);
      } else if (role === 'VOLUNTEER') {
        const keys: [string, string][] = [
          ['gender', 'gender'], ['date_of_birth', 'dateOfBirth'], ['blood_group', 'bloodGroup'],
          ['occupation', 'occupation'], ['college_or_company', 'collegeOrCompany'],
          ['address', 'address'], ['city', 'city'], ['district', 'district'],
          ['state', 'state'], ['pincode', 'pincode'],
          ['vehicle_type', 'vehicleType'], ['vehicle_number', 'vehicleNumber'],
          ['driving_license_number', 'drivingLicenseNumber'],
          ['emergency_contact_name', 'emergencyContactName'], ['relationship', 'relationship'],
          ['emergency_contact_number', 'emergencyContactNumber'],
          ['about_yourself', 'aboutYourself'],
        ];
        keys.forEach(([api, local]) => { if (d[local]) fd.append(api, String(d[local])); });
        const avail = d['availability'];
        if (Array.isArray(avail) && avail.length > 0) fd.append('availability', JSON.stringify(avail));
        if (files.document) fd.append('identity_proof', files.document);
        await authAPI.registerVolunteer(fd);
      }

      setStatus('success');
      resetSignup();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setErrorMsg(typeof detail === 'string' ? detail : JSON.stringify(detail) || 'Registration failed. Please try again.');
      setStatus('error');
    }
  };

  const ROLE_LABELS: Record<string, string> = { DONOR: 'Donor', RECEIVER: 'Receiver', VOLUNTEER: 'Volunteer' };

  return (
    <AuthLayout maxWidth={540}>
      <div>
        <SignupProgress currentStep={5} />

        {status === 'submitting' && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 20, animation: 'spin 1s linear infinite' }}>⏳</div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 24, color: '#1C1917', marginBottom: 8 }}>
              Creating your account...
            </h2>
            <p style={{ color: '#78716C', fontSize: 15 }}>Please wait while we set everything up.</p>
          </div>
        )}

        {status === 'error' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#FEF2F2', border: '3px solid #FECACA', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px' }}>❌</div>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 24, color: '#1C1917', marginBottom: 6 }}>
                Registration Failed
              </h2>
              <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>Don't worry — your data is safe. See the issue below.</p>
            </div>

            {/* Error message box */}
            <div style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', borderRadius: 14, padding: '16px 18px', marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>⚠️</span>
                <div>
                  <p style={{ color: '#DC2626', fontSize: 14, margin: '0 0 6px', fontWeight: 700 }}>
                    {errorMsg.toLowerCase().includes('email') ? 'Email Already Registered' : 'Registration Error'}
                  </p>
                  <p style={{ color: '#B91C1C', fontSize: 13, margin: 0, lineHeight: 1.6 }}>{errorMsg}</p>
                </div>
              </div>
            </div>

            {/* Specific help for email conflict */}
            {errorMsg.toLowerCase().includes('email') && (
              <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '14px 16px', marginBottom: 20 }}>
                <p style={{ fontSize: 13, color: '#92400E', margin: '0 0 8px', fontWeight: 700 }}>💡 What to do:</p>
                <ul style={{ fontSize: 13, color: '#B45309', margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
                  <li>Use a <strong>different email address</strong> that hasn't been registered</li>
                  <li>Or <strong>sign in</strong> if you already have an account with this email</li>
                  <li>One email = one account across all roles (Donor, Receiver, Volunteer)</li>
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12 }}>
              {/* Go back to Account page to change email */}
              <button
                onClick={() => navigate(
                  errorMsg.toLowerCase().includes('email') ? '/signup/account' : '/signup/documents',
                  errorMsg.toLowerCase().includes('email') ? { state: { keepData: true } } : undefined
                )}
                style={{ flex: 1, padding: '14px', borderRadius: 12, border: '2px solid #E5E7EB', background: 'white', color: '#374151', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
                {errorMsg.toLowerCase().includes('email') ? '✏️ Change Email' : '← Back'}
              </button>
              <button
                onClick={() => {
                  setStatus('submitting');
                  setErrorMsg('');
                  hasSubmitted.current = true;
                  submit();
                }}
                style={{ flex: 1, padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 12px rgba(245,159,11,0.3)' }}>
                🔄 Try Again
              </button>
            </div>
          </div>
        )}

        {status === 'success' && (
          <div style={{ textAlign: 'center' }}>
            {/* Success icon */}
            <div style={{
              width: 88, height: 88, borderRadius: '50%', margin: '0 auto 24px',
              background: 'linear-gradient(135deg,#F59E0B,#FF9500)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44,
              boxShadow: '0 8px 32px rgba(245,159,11,0.4)',
            }}>
              ✓
            </div>

            <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#1C1917', marginBottom: 8 }}>
              Registration Successful!
            </h1>
            <p style={{ color: '#78716C', fontSize: 15, marginBottom: 28, lineHeight: 1.6 }}>
              Welcome to FoodShare! 🎉
            </p>

            {/* Pending Card */}
            <div style={{ background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', border: '2px solid #F59E0B', borderRadius: 20, padding: '24px', marginBottom: 28, textAlign: 'left' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ fontSize: 36, flexShrink: 0 }}>⏳</div>
                <div>
                  <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#92400E', marginBottom: 6 }}>
                    Pending Admin Verification
                  </div>
                  <p style={{ fontSize: 14, color: '#B45309', lineHeight: 1.7, margin: 0 }}>
                    Your <strong>{state.role ? ROLE_LABELS[state.role] : ''}</strong> account is under review. Our admin team will activate it within <strong>24–48 hours</strong>. You'll be able to sign in after approval.
                  </p>
                </div>
              </div>
            </div>

            {/* Steps */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 28 }}>
              {[
                { icon: '📧', title: 'Check Email', desc: 'Verify your email address' },
                { icon: '⏱️', title: '24–48 hrs', desc: 'Admin review time' },
                { icon: '🚀', title: 'Get Started', desc: 'Access your dashboard' },
              ].map((item, i) => (
                <div key={i} style={{ background: '#F9FAFB', borderRadius: 14, padding: '16px 12px', border: '1px solid #E5E7EB', textAlign: 'center' }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#1F2937', marginBottom: 3 }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>{item.desc}</div>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link to="/signin" style={{
                display: 'block', padding: '15px', borderRadius: 12,
                background: 'linear-gradient(135deg,#F59E0B,#FF9500)',
                color: '#1C1917', fontWeight: 700, fontSize: 16, textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(245,159,11,0.35)', textAlign: 'center',
              }}>
                Go to Sign In →
              </Link>
              <Link to="/" style={{
                display: 'block', padding: '14px', borderRadius: 12,
                border: '2px solid #E5E7EB', background: 'white',
                color: '#374151', fontWeight: 600, fontSize: 15, textDecoration: 'none', textAlign: 'center',
              }}>
                ← Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};

export default SuccessPage;
