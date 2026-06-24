import React, { useEffect, useRef, useState } from 'react';
import api from '../../services/api';

interface Profile {
  user_id: string; full_name: string; email: string; phone_number: string;
  status: string; created_at: string;
  organization_type: string | null; organization_name: string | null;
  registration_number: string | null; contact_person_name: string | null;
  designation: string | null; alternate_phone: string | null;
  address: string | null; city: string | null; district: string | null;
  state: string | null; pincode: string | null;
  people_served_per_day: number | null; children_count: number | null; adult_count: number | null;
  description: string | null; profile_image: string | null;
}

const inp: React.CSSProperties = {
  width: '100%', padding: '11px 14px', borderRadius: 10, fontSize: 14,
  border: '2px solid #E2E8F0', outline: 'none', background: '#F8FAFC',
  color: '#1F2937', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
};
const lbl: React.CSSProperties = {
  display: 'block', fontWeight: 700, fontSize: 11, color: '#374151',
  marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em',
};
const foc = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.target.style.borderColor = '#0EA5E9'; e.target.style.background = '#FFF';
};
const blr = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.target.style.borderColor = '#E2E8F0'; e.target.style.background = '#F8FAFC';
};

const SH: React.FC<{ icon: string; title: string }> = ({ icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '24px 0 16px', paddingBottom: 10, borderBottom: '2px solid #E0F2FE' }}>
    <span style={{ fontSize: 18 }}>{icon}</span>
    <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 14, color: '#0369A1', margin: 0 }}>{title}</h3>
  </div>
);

const ORG_TYPES = ['NGO', 'ORPHANAGE', 'OLD_AGE_HOME', 'SHELTER', 'COMMUNITY_CENTER'];
const ORG_LABELS: Record<string, string> = {
  NGO: '🏛️ NGO', ORPHANAGE: '👶 Orphanage', OLD_AGE_HOME: '👴 Old Age Home',
  SHELTER: '🏕️ Shelter', COMMUNITY_CENTER: '🏘️ Community Center',
};

const ReceiverProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm]       = useState<Partial<Profile>>({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [toast, setToast]     = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile]       = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    try { const r = await api.get('/receiver/profile'); setProfile(r.data); setForm(r.data); }
    catch { showToast('Failed to load profile.', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const set = (k: keyof Profile, v: string | number) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    const fd = new FormData();
    const fields: (keyof Profile)[] = [
      'full_name','phone_number','organization_name','registration_number',
      'contact_person_name','designation','alternate_phone','address','city',
      'district','state','pincode','people_served_per_day','children_count',
      'adult_count','description',
    ];
    fields.forEach(k => { if (form[k] != null) fd.append(k, String(form[k])); });
    if (avatarFile) fd.append('profile_image', avatarFile);
    try {
      const r = await api.patch('/receiver/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(r.data); setForm(r.data); setEditMode(false); setAvatarFile(null);
      showToast('✅ Profile updated!');
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(d || 'Failed to save.', 'error');
    } finally { setSaving(false); }
  };

  const avatarSrc = avatarPreview || (profile?.profile_image ? `http://localhost:8000/${profile.profile_image}` : null);
  const initials  = profile?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'R';
  const since     = profile ? new Date(profile.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', background: toast.type === 'success' ? '#0C1A2E' : '#FEF2F2', color: toast.type === 'success' ? '#FFF' : '#DC2626' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#0C1A2E', margin: '0 0 6px' }}>My Profile 👤</h1>
          <p style={{ color: '#64748B', fontSize: 14, margin: 0 }}>Manage your organization details and contact info.</p>
        </div>
        {!editMode ? (
          <button onClick={() => setEditMode(true)} style={{ padding: '12px 22px', borderRadius: 12, border: '2px solid #0EA5E9', background: '#EFF6FF', color: '#0369A1', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>✏️ Edit Profile</button>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setEditMode(false); setForm(profile || {}); setAvatarFile(null); setAvatarPreview(null); }} style={{ padding: '12px 20px', borderRadius: 12, border: '2px solid #E2E8F0', background: '#FFF', color: '#374151', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: saving ? '#D1D5DB' : 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: saving ? '#6B7280' : '#FFF', fontWeight: 800, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: saving ? 'none' : '0 4px 14px rgba(14,165,233,0.3)' }}>
              {saving ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
          </div>
        )}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748B' }}>⏳ Loading profile...</div>}

      {profile && (
        <>
          {/* Avatar + top card */}
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 24, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: avatarSrc ? 'transparent' : 'linear-gradient(135deg,#0EA5E9,#06B6D4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800, color: '#FFF', border: '4px solid #BAE6FD', overflow: 'hidden', boxShadow: '0 4px 16px rgba(14,165,233,0.25)' }}>
                  {avatarSrc ? <img src={avatarSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                </div>
                {editMode && (
                  <>
                    <button onClick={() => fileRef.current?.click()} style={{ position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: '50%', background: '#0C1A2E', border: '2px solid #FFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>📷</button>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { if (e.target.files?.[0]) { setAvatarFile(e.target.files[0]); setAvatarPreview(URL.createObjectURL(e.target.files[0])); } }} />
                  </>
                )}
              </div>
              <div>
                <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#0C1A2E', margin: '0 0 4px' }}>{profile.full_name}</h2>
                <div style={{ fontSize: 14, color: '#64748B', marginBottom: 8 }}>📧 {profile.email} &nbsp;·&nbsp; 📞 {profile.phone_number}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, background: '#F0FDF4', color: '#059669', border: '1px solid #A7F3D0', borderRadius: 50, padding: '3px 12px' }}>✅ {profile.status}</span>
                  {profile.organization_type && (
                    <span style={{ fontSize: 12, fontWeight: 700, background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', borderRadius: 50, padding: '3px 12px' }}>{ORG_LABELS[profile.organization_type] || profile.organization_type}</span>
                  )}
                  <span style={{ fontSize: 12, color: '#94A3B8', alignSelf: 'center' }}>Member since {since}</span>
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div style={{ display: 'flex', gap: 16, flexShrink: 0 }}>
              {[
                { icon: '👶', label: 'Children', value: profile.children_count ?? '—' },
                { icon: '👴', label: 'Adults',   value: profile.adult_count ?? '—' },
                { icon: '🍽️', label: 'Fed/Day',  value: profile.people_served_per_day ?? '—' },
              ].map(i => (
                <div key={i.label} style={{ textAlign: 'center', padding: '12px 18px', background: '#F0F9FF', borderRadius: 14, border: '1.5px solid #BAE6FD', minWidth: 90 }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{i.icon}</div>
                  <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#0C1A2E', marginBottom: 2 }}>{i.value}</div>
                  <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>{i.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Form card */}
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20 }}>
            <SH icon="👤" title="Personal Information" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 18, marginBottom: 8 }}>
              {([
                { key: 'full_name', label: 'Full Name', editable: true },
                { key: 'phone_number', label: 'Phone Number', editable: true },
                { key: 'email', label: 'Email (cannot change)', editable: false },
              ] as { key: keyof Profile; label: string; editable: boolean }[]).map(f => (
                <div key={f.key as string}>
                  <label style={lbl}>{f.label}</label>
                  {editMode && f.editable
                    ? <input value={(form[f.key] as string) || ''} onChange={e => set(f.key, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[f.key] ? '#1C1917' : '#9CA3AF', padding: '10px 0', fontWeight: f.editable ? 600 : 400 }}>{(profile[f.key] as string) || '—'}</div>
                  }
                </div>
              ))}
              <div>
                <label style={lbl}>Organization Type</label>
                {editMode ? (
                  <select value={(form.organization_type as string) || ''} onChange={e => set('organization_type', e.target.value)} style={{ ...inp, cursor: 'pointer' }}>
                    <option value="">Select type</option>
                    {ORG_TYPES.map(t => <option key={t} value={t}>{ORG_LABELS[t]}</option>)}
                  </select>
                ) : (
                  <div style={{ fontSize: 14, color: profile.organization_type ? '#1C1917' : '#9CA3AF', padding: '10px 0', fontWeight: 600 }}>
                    {profile.organization_type ? (ORG_LABELS[profile.organization_type] || profile.organization_type) : '—'}
                  </div>
                )}
              </div>
            </div>

            <SH icon="🏢" title="Organization Details" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 18, marginBottom: 8 }}>
              {([
                { key: 'organization_name', label: 'Organization Name' },
                { key: 'registration_number', label: 'Reg. Number' },
                { key: 'contact_person_name', label: 'Contact Person' },
                { key: 'designation', label: 'Designation' },
                { key: 'alternate_phone', label: 'Alternate Phone' },
              ] as { key: keyof Profile; label: string }[]).map(f => (
                <div key={f.key as string}>
                  <label style={lbl}>{f.label}</label>
                  {editMode
                    ? <input value={(form[f.key] as string) || ''} onChange={e => set(f.key, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[f.key] ? '#1C1917' : '#9CA3AF', padding: '10px 0' }}>{(profile[f.key] as string) || '—'}</div>
                  }
                </div>
              ))}
            </div>

            <SH icon="📊" title="Capacity" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 16 }}>
              {([
                { key: 'people_served_per_day', label: 'People Served Per Day' },
                { key: 'children_count', label: 'Children Count' },
                { key: 'adult_count', label: 'Adult Count' },
              ] as { key: keyof Profile; label: string }[]).map(f => (
                <div key={f.key as string}>
                  <label style={lbl}>{f.label}</label>
                  {editMode
                    ? <input type="number" value={(form[f.key] as number) || ''} onChange={e => set(f.key, parseInt(e.target.value) || 0)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 15, fontWeight: 700, color: profile[f.key] != null ? '#0369A1' : '#9CA3AF', padding: '10px 0' }}>{profile[f.key] != null ? String(profile[f.key]) : '—'}</div>
                  }
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 8 }}>
              <label style={lbl}>About / Description</label>
              {editMode
                ? <textarea rows={3} value={form.description || ''} onChange={e => set('description', e.target.value)} style={{ ...inp, resize: 'vertical' }} onFocus={foc} onBlur={blr} />
                : <div style={{ fontSize: 14, color: profile.description ? '#1C1917' : '#9CA3AF', lineHeight: 1.6 }}>{profile.description || 'Not set'}</div>
              }
            </div>

            <SH icon="📍" title="Address" />
            <div style={{ marginBottom: 14 }}>
              <label style={lbl}>Street Address</label>
              {editMode
                ? <input value={form.address || ''} onChange={e => set('address', e.target.value)} placeholder="Street, landmark..." style={inp} onFocus={foc} onBlur={blr} />
                : <div style={{ fontSize: 14, color: profile.address ? '#1C1917' : '#9CA3AF' }}>{profile.address || '—'}</div>
              }
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
              {(['city','district','state','pincode'] as (keyof Profile)[]).map(k => (
                <div key={k as string}>
                  <label style={lbl}>{String(k).charAt(0).toUpperCase() + String(k).slice(1)}</label>
                  {editMode
                    ? <input value={(form[k] as string) || ''} onChange={e => set(k, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[k] ? '#1C1917' : '#9CA3AF', padding: '10px 0' }}>{(profile[k] as string) || '—'}</div>
                  }
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReceiverProfilePage;
