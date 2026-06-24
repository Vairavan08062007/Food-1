import React, { useEffect, useRef, useState } from 'react';
import api from '../../services/api';

interface Profile {
  user_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  status: string;
  created_at: string;
  donor_type: string | null;
  organization_name: string | null;
  contact_person_name: string | null;
  alternate_phone: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  food_license_number: string | null;
  description: string | null;
  profile_image: string | null;
}

const inp: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
  border: '2px solid #E5E7EB', outline: 'none', background: '#FAFAFA',
  color: '#1F2937', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
};
const lbl: React.CSSProperties = {
  display: 'block', fontWeight: 700, fontSize: 12, color: '#374151',
  marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em',
};
const focus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.target.style.borderColor = '#F59E0B';
  e.target.style.background = '#FFF';
  e.target.style.boxShadow = '0 0 0 3px rgba(245,159,11,0.1)';
};
const blur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.target.style.borderColor = '#E5E7EB';
  e.target.style.background = '#FAFAFA';
  e.target.style.boxShadow = 'none';
};

const SH: React.FC<{ icon: string; title: string }> = ({ icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '24px 0 16px', paddingBottom: 10, borderBottom: '2px solid #FEF3C7' }}>
    <span style={{ fontSize: 18 }}>{icon}</span>
    <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 14, color: '#92400E', margin: 0 }}>{title}</h3>
  </div>
);

const DONOR_TYPES = ['HOTEL', 'RESTAURANT', 'MARRIAGE_HALL', 'INDIVIDUAL', 'EVENT_ORGANIZER', 'HOUSEHOLD'];
const DONOR_TYPE_LABELS: Record<string, string> = {
  HOTEL: '🏨 Hotel', RESTAURANT: '🍽️ Restaurant',
  MARRIAGE_HALL: '🏛️ Marriage Hall', INDIVIDUAL: '👤 Individual',
  EVENT_ORGANIZER: '🎪 Event Organizer', HOUSEHOLD: '🏠 Household',
};

const DonorProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<Partial<Profile>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [editMode, setEditMode] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    try {
      const res = await api.get('/donor/profile');
      setProfile(res.data);
      setForm(res.data);
    } catch { showToast('Failed to load profile.', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const set = (k: keyof Profile, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleAvatar = (files: FileList | null) => {
    if (!files || !files[0]) return;
    setAvatarFile(files[0]);
    setAvatarPreview(URL.createObjectURL(files[0]));
  };

  const handleSave = async () => {
    setSaving(true);
    const fd = new FormData();
    const fields: (keyof Profile)[] = [
      'full_name','phone_number','organization_name','contact_person_name',
      'alternate_phone','address','city','district','state','pincode',
      'food_license_number','description',
    ];
    fields.forEach(k => { if (form[k] != null) fd.append(k, String(form[k])); });
    if (avatarFile) fd.append('profile_image', avatarFile);

    try {
      const res = await api.patch('/donor/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(res.data);
      setForm(res.data);
      setEditMode(false);
      setAvatarFile(null);
      showToast('✅ Profile updated successfully!');
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(detail || 'Failed to save profile.', 'error');
    } finally { setSaving(false); }
  };

  const memberSince = profile ? new Date(profile.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const avatarSrc = avatarPreview || (profile?.profile_image ? `http://localhost:8000/${profile.profile_image}` : null);
  const initials = profile?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'D';

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', background: toast.type === 'success' ? '#1C1917' : '#FEF2F2', color: toast.type === 'success' ? '#FFF' : '#DC2626', border: toast.type === 'error' ? '1px solid #FECACA' : 'none' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 6px' }}>My Profile 👤</h1>
          <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>Manage your donor account and organization details.</p>
        </div>
        {!editMode ? (
          <button onClick={() => setEditMode(true)}
            style={{ padding: '12px 22px', borderRadius: 12, border: '2px solid #F59E0B', background: '#FFFBEB', color: '#92400E', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
            ✏️ Edit Profile
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setEditMode(false); setForm(profile || {}); setAvatarFile(null); setAvatarPreview(null); }}
              style={{ padding: '12px 20px', borderRadius: 12, border: '2px solid #E5E7EB', background: '#FFF', color: '#374151', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: saving ? '#D1D5DB' : 'linear-gradient(135deg,#F59E0B,#FF9500)', color: saving ? '#6B7280' : '#1C1917', fontWeight: 800, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: saving ? 'none' : '0 4px 14px rgba(245,159,11,0.3)' }}>
              {saving ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
          </div>
        )}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#78716C' }}>⏳ Loading profile...</div>}

      {profile && (
        <>
          {/* Avatar + account status card */}
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 24, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              {/* Avatar */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: avatarSrc ? 'transparent' : 'linear-gradient(135deg,#F59E0B,#FF9500)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800, color: '#FFF', border: '4px solid #FEF3C7', overflow: 'hidden', boxShadow: '0 4px 16px rgba(245,159,11,0.25)' }}>
                  {avatarSrc ? <img src={avatarSrc} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                </div>
                {editMode && (
                  <>
                    <button onClick={() => fileRef.current?.click()}
                      style={{ position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: '50%', background: '#1C1917', border: '2px solid #FFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                      📷
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleAvatar(e.target.files)} />
                  </>
                )}
              </div>

              {/* Info */}
              <div>
                <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#1C1917', margin: '0 0 4px' }}>
                  {profile.full_name}
                </h2>
                <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 8 }}>
                  📧 {profile.email} &nbsp;·&nbsp; 📞 {profile.phone_number}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, background: '#F0FDF4', color: '#059669', border: '1px solid #A7F3D0', borderRadius: 50, padding: '3px 12px' }}>
                    ✅ {profile.status}
                  </span>
                  {profile.donor_type && (
                    <span style={{ fontSize: 12, fontWeight: 700, background: '#FFFBEB', color: '#D97706', border: '1px solid #FDE68A', borderRadius: 50, padding: '3px 12px' }}>
                      {DONOR_TYPE_LABELS[profile.donor_type] || profile.donor_type}
                    </span>
                  )}
                  <span style={{ fontSize: 12, color: '#9CA3AF', alignSelf: 'center' }}>
                    Member since {memberSince}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick account info — right side */}
            <div style={{ display: 'flex', gap: 24, flexShrink: 0 }}>
              {[
                { icon: '📅', label: 'Member Since', value: memberSince },
                { icon: '🔒', label: 'Account Status', value: profile.status },
                { icon: '🆔', label: 'User ID', value: profile.user_id.slice(0, 8) + '...' },
              ].map(item => (
                <div key={item.label} style={{ textAlign: 'center', padding: '12px 20px', background: '#F9FAFB', borderRadius: 14, border: '1.5px solid #E5E7EB', minWidth: 120 }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{item.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1C1917', marginBottom: 2 }}>{item.value}</div>
                  <div style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Main form card */}
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20 }}>
            <SH icon="👤" title="Personal Information" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20, marginBottom: 8 }}>
              <div>
                <label style={lbl}>Full Name</label>
                {editMode
                  ? <input value={form.full_name || ''} onChange={e => set('full_name', e.target.value)} style={inp} onFocus={focus} onBlur={blur} />
                  : <div style={{ fontSize: 15, color: '#1C1917', fontWeight: 600, padding: '11px 0' }}>{profile.full_name}</div>
                }
              </div>
              <div>
                <label style={lbl}>Phone Number</label>
                {editMode
                  ? <input value={form.phone_number || ''} onChange={e => set('phone_number', e.target.value)} style={inp} onFocus={focus} onBlur={blur} />
                  : <div style={{ fontSize: 15, color: '#1C1917', fontWeight: 600, padding: '11px 0' }}>{profile.phone_number}</div>
                }
              </div>
              <div>
                <label style={lbl}>Email Address</label>
                <div style={{ fontSize: 14, color: '#6B7280', padding: '11px 0' }}>{profile.email} <span style={{ fontSize: 11, color: '#9CA3AF' }}>(cannot change)</span></div>
              </div>
              <div>
                <label style={lbl}>Donor Type</label>
                {editMode ? (
                  <select value={form.donor_type || ''} onChange={e => set('donor_type', e.target.value)}
                    style={{ ...inp, cursor: 'pointer' }}
                    onFocus={e => { e.target.style.borderColor = '#F59E0B'; }}
                    onBlur={e => { e.target.style.borderColor = '#E5E7EB'; }}>
                    <option value="">Select type</option>
                    {DONOR_TYPES.map(t => <option key={t} value={t}>{DONOR_TYPE_LABELS[t]}</option>)}
                  </select>
                ) : (
                  <div style={{ fontSize: 15, color: '#1C1917', fontWeight: 600, padding: '11px 0' }}>
                    {profile.donor_type ? (DONOR_TYPE_LABELS[profile.donor_type] || profile.donor_type) : <span style={{ color: '#9CA3AF' }}>Not set</span>}
                  </div>
                )}
              </div>
            </div>

            <SH icon="🏢" title="Organization Details" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20, marginBottom: 8 }}>
              {([
                { key: 'organization_name', label: 'Organization Name' },
                { key: 'contact_person_name', label: 'Contact Person' },
                { key: 'alternate_phone', label: 'Alternate Phone' },
                { key: 'food_license_number', label: 'Food License No.' },
              ] as { key: keyof Profile; label: string }[]).map(f => (
                <div key={f.key}>
                  <label style={lbl}>{f.label}</label>
                  {editMode
                    ? <input value={(form[f.key] as string) || ''} onChange={e => set(f.key, e.target.value)} style={inp} onFocus={focus} onBlur={blur} />
                    : <div style={{ fontSize: 14, color: profile[f.key] ? '#1C1917' : '#9CA3AF', padding: '11px 0' }}>{(profile[f.key] as string) || 'Not set'}</div>
                  }
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 8 }}>
              <label style={lbl}>About / Description</label>
              {editMode
                ? <textarea rows={3} value={form.description || ''} onChange={e => set('description', e.target.value)} style={{ ...inp, resize: 'vertical' }} onFocus={focus} onBlur={blur} />
                : <div style={{ fontSize: 14, color: profile.description ? '#1C1917' : '#9CA3AF', lineHeight: 1.6 }}>{profile.description || 'Not set'}</div>
              }
            </div>

            <SH icon="📍" title="Address" />
            <div style={{ marginBottom: 16 }}>
              <label style={lbl}>Street Address</label>
              {editMode
                ? <input value={form.address || ''} onChange={e => set('address', e.target.value)} placeholder="Street address, landmark..." style={inp} onFocus={focus} onBlur={blur} />
                : <div style={{ fontSize: 14, color: profile.address ? '#1C1917' : '#9CA3AF' }}>{profile.address || 'Not set'}</div>
              }
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12 }}>
              {([
                { key: 'city', label: 'City' },
                { key: 'district', label: 'District' },
                { key: 'state', label: 'State' },
                { key: 'pincode', label: 'Pincode' },
              ] as { key: keyof Profile; label: string }[]).map(f => (
                <div key={f.key}>
                  <label style={lbl}>{f.label}</label>
                  {editMode
                    ? <input value={(form[f.key] as string) || ''} onChange={e => set(f.key, e.target.value)} style={inp} onFocus={focus} onBlur={blur} />
                    : <div style={{ fontSize: 14, color: profile[f.key] ? '#1C1917' : '#9CA3AF' }}>{(profile[f.key] as string) || '—'}</div>
                  }
                </div>
              ))}
            </div>
          </div>

          {/* Removed duplicate account info card — moved to top header card */}
        </>
      )}
    </div>
  );
};

export default DonorProfilePage;
