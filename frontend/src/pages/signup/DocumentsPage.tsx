import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import SignupProgress from '../../components/SignupProgress';
import { useSignup } from '../../context/SignupContext';

const DropZone: React.FC<{
  id: string; label: string; hint: string; required?: boolean;
  file: File | null; onChange: (f: File | null) => void;
  accept?: string;
}> = ({ id, label, hint, required, file, onChange, accept = 'image/*,.pdf' }) => {
  const [drag, setDrag] = useState(false);
  const preview = file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null;

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer.files[0]; if (f) onChange(f);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#374151', marginBottom: 8 }}>
        {label}{required && <span style={{ color: '#EF4444', marginLeft: 2 }}>*</span>}
      </label>
      <label htmlFor={id}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: file ? '16px' : '32px 20px',
          borderRadius: 16, border: `2px dashed ${drag ? '#F59E0B' : file ? '#10B981' : '#D1D5DB'}`,
          background: drag ? '#FFFBEB' : file ? '#F0FDF4' : '#FAFAFA',
          cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center',
        }}>
        {file ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%' }}>
            {preview ? (
              <img src={preview} alt="" style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
            ) : (
              <div style={{ width: 64, height: 64, borderRadius: 10, background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>📄</div>
            )}
            <div style={{ textAlign: 'left', flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: '#065F46', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</div>
              <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>{(file.size / 1024).toFixed(1)} KB</div>
              <button type="button" onClick={e => { e.preventDefault(); onChange(null); }}
                style={{ fontSize: 12, color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: 4, fontWeight: 600 }}>
                × Remove
              </button>
            </div>
            <span style={{ fontSize: 24, flexShrink: 0 }}>✅</span>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 36, marginBottom: 10 }}>📁</div>
            <div style={{ fontWeight: 600, fontSize: 14, color: '#374151', marginBottom: 4 }}>
              Drop file here or <span style={{ color: '#F59E0B' }}>browse</span>
            </div>
            <div style={{ fontSize: 12, color: '#9CA3AF' }}>{hint}</div>
          </>
        )}
        <input id={id} type="file" accept={accept} style={{ display: 'none' }} onChange={e => onChange(e.target.files?.[0] || null)} />
      </label>
    </div>
  );
};

const DocumentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setFiles } = useSignup();
  const [profileImage, setProfileImage] = useState<File | null>(state.files.profileImage);
  const [document, setDocument] = useState<File | null>(state.files.document);

  React.useEffect(() => { if (!state.role) navigate('/signup'); }, [state.role, navigate]);

  const handleNext = () => {
    setFiles({ profileImage, document });
    navigate('/signup/success');
  };

  const roleLabel: Record<string, string> = { DONOR: '🍱 Donor', RECEIVER: '🏛️ Receiver', VOLUNTEER: '🚴 Volunteer' };

  return (
    <AuthLayout maxWidth={560}>
      <div>
        <SignupProgress currentStep={4} />

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', marginBottom: 6 }}>
            Document Upload
          </h1>
          <p style={{ color: '#78716C', fontSize: 14 }}>
            Upload your documents for verification. You can also skip and upload later.
          </p>
        </div>

        {state.role && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 50, padding: '5px 14px', marginBottom: 24 }}>
            <span style={{ fontSize: 13, color: '#92400E', fontWeight: 600 }}>{roleLabel[state.role]}</span>
          </div>
        )}

        <DropZone
          id="doc-profile" label="Profile Photo" hint="JPG, PNG – max 5MB"
          file={profileImage} onChange={setProfileImage} accept="image/*"
        />

        {state.role === 'RECEIVER' && (
          <DropZone
            id="doc-proof" label="Organization Proof Document" hint="Registration certificate – PDF, JPG, PNG" required
            file={document} onChange={setDocument} accept="image/*,.pdf"
          />
        )}

        {state.role === 'VOLUNTEER' && (
          <DropZone
            id="doc-id" label="Identity Proof" hint="Aadhaar / Voter ID / Passport – PDF, JPG, PNG"
            file={document} onChange={setDocument} accept="image/*,.pdf"
          />
        )}

        {state.role === 'DONOR' && (
          <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}>
            <p style={{ fontSize: 13, color: '#1E40AF', margin: 0, lineHeight: 1.6 }}>
              💡 Food License and other organization documents can be uploaded later from your Donor Dashboard after approval.
            </p>
          </div>
        )}

        {/* Security note */}
        <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '14px 16px', marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 18 }}>🔒</span>
            <p style={{ fontSize: 12, color: '#6B7280', margin: 0, lineHeight: 1.6 }}>
              Your documents are encrypted and stored securely. Only our admin team can access them strictly for verification purposes.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" onClick={() => navigate('/signup/details')} style={{ flex: 1, padding: '14px', borderRadius: 12, border: '2px solid #E5E7EB', background: 'white', color: '#374151', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            ← Back
          </button>
          <button type="button" onClick={handleNext} style={{ flex: 2, padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 16px rgba(245,159,11,0.35)', fontFamily: 'Inter, sans-serif' }}>
            Complete Registration →
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default DocumentsPage;
