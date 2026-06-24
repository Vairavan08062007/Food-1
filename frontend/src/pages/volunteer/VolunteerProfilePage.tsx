import React, { useEffect, useRef, useState } from 'react';
import api from '../../services/api';

interface Profile {
  user_id: string; full_name: string; email: string; phone_number: string;
  status: string; created_at: string;
  gender: string | null; date_of_birth: string | null; blood_group: string | null;
  occupation: string | null; college_or_company: string | null;
  address: string | null; city: string | null; district: string | null;
  state: string | null; pincode: string | null;
  vehicle_type: string | null; vehicle_number: string | null; driving_license_number: string | null;
  emergency_contact_name: string | null; emergency_relationship: string | null;
  emergency_contact_number: string | null;
  availability: string[] | null;
  about_yourself: string | null; profile_image: string | null;
}

const inp: React.CSSProperties = { width: '100%', padding: '11px 14px', borderRadius: 10, fontSize: 14, border: '2px solid #D1FAE5', outline: 'none', background: '#F8FAFC', color: '#1F2937', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' };
const lbl: React.CSSProperties = { display: 'block', fontWeight: 700, fontSize: 11, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' };
const foc = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { e.target.style.borderColor = '#10B981'; e.target.style.background = '#FFF'; };
const blr = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { e.target.style.borderColor = '#D1FAE5'; e.target.style.background = '#F8FAFC'; };

const SH: React.FC<{ icon: string; title: string }> = ({ icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '24px 0 16px', paddingBottom: 10, borderBottom: '2px solid #D1FAE5' }}>
    <span style={{ fontSize: 18 }}>{icon}</span>
    <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 14, color: '#059669', margin: 0 }}>{title}</h3>
  </div>
);

const GENDERS    = ['MALE','FEMALE','OTHER'];
const VEHICLES   = ['BIKE','CAR','CYCLE','AUTO','NONE'];
const AVAIL_OPTS = ['MORNING','AFTERNOON','EVENING','WEEKENDS','ANYTIME'];
const V_LABELS: Record<string, string> = { BIKE:'🏍️ Bike', CAR:'🚗 Car', CYCLE:'🚲 Cycle', AUTO:'🛺 Auto', NONE:'🚶 No Vehicle' };

const VolunteerProfilePage: React.FC = () => {
  const [profile, setProfile]   = useState<Profile | null>(null);
  const [form, setForm]         = useState<Partial<Profile>>({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [toast, setToast]       = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile]       = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const load = async () => {
    try { const r = await api.get('/volunteer/profile'); setProfile(r.data); setForm(r.data); }
    catch { showToast('Failed to load profile.', 'error'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const set = (k: keyof Profile, v: string | string[]) => setForm(p => ({ ...p, [k]: v }));

  const toggleAvail = (opt: string) => {
    const current: string[] = (form.availability as string[]) || [];
    set('availability', current.includes(opt) ? current.filter(a => a !== opt) : [...current, opt]);
  };

  const handleSave = async () => {
    setSaving(true);
    const fd = new FormData();
    const strFields: (keyof Profile)[] = [
      'full_name','phone_number','gender','date_of_birth','blood_group','occupation',
      'college_or_company','address','city','district','state','pincode',
      'vehicle_type','vehicle_number','driving_license_number',
      'emergency_contact_name','emergency_relationship','emergency_contact_number','about_yourself',
    ];
    strFields.forEach(k => { if (form[k] != null && form[k] !== '') fd.append(k, String(form[k])); });
    if (form.availability) fd.append('availability', JSON.stringify(form.availability));
    if (avatarFile) fd.append('profile_image', avatarFile);
    try {
      const r = await api.patch('/volunteer/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(r.data); setForm(r.data); setEditMode(false); setAvatarFile(null);
      showToast('✅ Profile updated!');
    } catch (err: unknown) {
      showToast((err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Failed to save.', 'error');
    } finally { setSaving(false); }
  };

  const avatarSrc = avatarPreview || (profile?.profile_image ? `http://localhost:8000/${profile.profile_image}` : null);
  const initials  = profile?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'V';
  const since     = profile ? new Date(profile.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', background: toast.type === 'success' ? '#052E16' : '#FEF2F2', color: toast.type === 'success' ? '#FFF' : '#DC2626' }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#052E16', margin: '0 0 6px' }}>My Profile 👤</h1>
          <p style={{ color: '#6B7280', fontSize: 14, margin: 0 }}>Manage your volunteer details and availability.</p>
        </div>
        {!editMode ? (
          <button onClick={() => setEditMode(true)} style={{ padding: '12px 22px', borderRadius: 12, border: '2px solid #10B981', background: '#F0FDF4', color: '#059669', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>✏️ Edit Profile</button>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setEditMode(false); setForm(profile || {}); setAvatarFile(null); setAvatarPreview(null); }} style={{ padding: '12px 20px', borderRadius: 12, border: '2px solid #E5E7EB', background: '#FFF', color: '#374151', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handleSave} disabled={saving} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: saving ? '#D1D5DB' : 'linear-gradient(135deg,#10B981,#34D399)', color: saving ? '#6B7280' : '#FFF', fontWeight: 800, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: saving ? 'none' : '0 4px 14px rgba(16,185,129,0.3)' }}>
              {saving ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
          </div>
        )}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px', color: '#6B7280' }}>⏳ Loading...</div>}

      {profile && (
        <>
          {/* Avatar + top card */}
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #D1FAE5', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 24, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{ width: 100, height: 100, borderRadius: '50%', background: avatarSrc ? 'transparent' : 'linear-gradient(135deg,#10B981,#34D399)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800, color: '#FFF', border: '4px solid #A7F3D0', overflow: 'hidden', boxShadow: '0 4px 16px rgba(16,185,129,0.25)' }}>
                  {avatarSrc ? <img src={avatarSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                </div>
                {editMode && (
                  <>
                    <button onClick={() => fileRef.current?.click()} style={{ position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: '50%', background: '#052E16', border: '2px solid #FFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>📷</button>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { if (e.target.files?.[0]) { setAvatarFile(e.target.files[0]); setAvatarPreview(URL.createObjectURL(e.target.files[0])); } }} />
                  </>
                )}
              </div>
              <div>
                <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#052E16', margin: '0 0 4px' }}>{profile.full_name}</h2>
                <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 8 }}>📧 {profile.email} &nbsp;·&nbsp; 📞 {profile.phone_number}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, background: '#F0FDF4', color: '#059669', border: '1px solid #A7F3D0', borderRadius: 50, padding: '3px 12px' }}>✅ {profile.status}</span>
                  {profile.vehicle_type && profile.vehicle_type !== 'NONE' && (
                    <span style={{ fontSize: 12, fontWeight: 700, background: '#FFFBEB', color: '#D97706', border: '1px solid #FDE68A', borderRadius: 50, padding: '3px 12px' }}>{V_LABELS[profile.vehicle_type] || profile.vehicle_type}</span>
                  )}
                  <span style={{ fontSize: 12, color: '#9CA3AF', alignSelf: 'center' }}>Member since {since}</span>
                </div>
              </div>
            </div>

            {/* Availability quick view */}
            <div style={{ flexShrink: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Availability</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', maxWidth: 220 }}>
                {AVAIL_OPTS.map(opt => {
                  const active = (profile.availability || []).includes(opt);
                  return <span key={opt} style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 50, background: active ? '#F0FDF4' : '#F1F5F9', color: active ? '#059669' : '#94A3B8', border: `1px solid ${active ? '#A7F3D0' : '#E2E8F0'}` }}>{opt}</span>;
                })}
              </div>
            </div>
          </div>

          {/* Form card */}
          <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #D1FAE5', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20 }}>
            <SH icon="👤" title="Personal Information" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 18, marginBottom: 8 }}>
              {([
                { k: 'full_name', l: 'Full Name', editable: true },
                { k: 'phone_number', l: 'Phone Number', editable: true },
                { k: 'email', l: 'Email (cannot change)', editable: false },
                { k: 'blood_group', l: 'Blood Group', editable: true },
                { k: 'date_of_birth', l: 'Date of Birth', editable: true, type: 'date' },
                { k: 'occupation', l: 'Occupation', editable: true },
                { k: 'college_or_company', l: 'College / Company', editable: true },
              ] as { k: keyof Profile; l: string; editable: boolean; type?: string }[]).map(f => (
                <div key={f.k as string}>
                  <label style={lbl}>{f.l}</label>
                  {editMode && f.editable
                    ? <input type={f.type || 'text'} value={(form[f.k] as string) || ''} onChange={e => set(f.k, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[f.k] ? '#052E16' : '#9CA3AF', padding: '10px 0', fontWeight: f.editable ? 600 : 400 }}>{(profile[f.k] as string) || '—'}</div>
                  }
                </div>
              ))}
              <div>
                <label style={lbl}>Gender</label>
                {editMode ? (
                  <select value={(form.gender as string) || ''} onChange={e => set('gender', e.target.value)} style={{ ...inp, cursor: 'pointer' }} onFocus={foc} onBlur={blr}>
                    <option value="">Select</option>
                    {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                ) : <div style={{ fontSize: 14, color: profile.gender ? '#052E16' : '#9CA3AF', padding: '10px 0', fontWeight: 600 }}>{profile.gender || '—'}</div>}
              </div>
            </div>

            <SH icon="🚗" title="Vehicle Details" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 8 }}>
              <div>
                <label style={lbl}>Vehicle Type</label>
                {editMode ? (
                  <select value={(form.vehicle_type as string) || ''} onChange={e => set('vehicle_type', e.target.value)} style={{ ...inp, cursor: 'pointer' }} onFocus={foc} onBlur={blr}>
                    <option value="">Select</option>
                    {VEHICLES.map(v => <option key={v} value={v}>{V_LABELS[v]}</option>)}
                  </select>
                ) : <div style={{ fontSize: 14, color: profile.vehicle_type ? '#052E16' : '#9CA3AF', padding: '10px 0', fontWeight: 600 }}>{profile.vehicle_type ? (V_LABELS[profile.vehicle_type] || profile.vehicle_type) : '—'}</div>}
              </div>
              {(['vehicle_number','driving_license_number'] as (keyof Profile)[]).map(k => (
                <div key={k as string}>
                  <label style={lbl}>{k === 'vehicle_number' ? 'Vehicle Number' : 'Driving License'}</label>
                  {editMode ? <input value={(form[k] as string) || ''} onChange={e => set(k, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[k] ? '#052E16' : '#9CA3AF', padding: '10px 0' }}>{(profile[k] as string) || '—'}</div>}
                </div>
              ))}
            </div>

            <SH icon="⏰" title="Availability" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {AVAIL_OPTS.map(opt => {
                const active = ((editMode ? form.availability : profile.availability) || []).includes(opt);
                return (
                  <button key={opt} onClick={() => editMode && toggleAvail(opt)} disabled={!editMode}
                    style={{ padding: '8px 16px', borderRadius: 50, border: `2px solid ${active ? '#10B981' : '#D1FAE5'}`, background: active ? '#F0FDF4' : '#FFF', color: active ? '#059669' : '#6B7280', fontWeight: 700, fontSize: 13, cursor: editMode ? 'pointer' : 'default', transition: 'all 0.15s' }}>
                    {opt}
                  </button>
                );
              })}
            </div>

            <SH icon="🆘" title="Emergency Contact" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 16 }}>
              {([
                { k: 'emergency_contact_name', l: 'Contact Name' },
                { k: 'emergency_relationship', l: 'Relationship' },
                { k: 'emergency_contact_number', l: 'Contact Number' },
              ] as { k: keyof Profile; l: string }[]).map(f => (
                <div key={f.k as string}>
                  <label style={lbl}>{f.l}</label>
                  {editMode ? <input value={(form[f.k] as string) || ''} onChange={e => set(f.k, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[f.k] ? '#052E16' : '#9CA3AF', padding: '10px 0' }}>{(profile[f.k] as string) || '—'}</div>}
                </div>
              ))}
            </div>

            <SH icon="📍" title="Address" />
            <div style={{ marginBottom: 14 }}>
              <label style={lbl}>Street Address</label>
              {editMode ? <input value={form.address || ''} onChange={e => set('address', e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                : <div style={{ fontSize: 14, color: profile.address ? '#052E16' : '#9CA3AF' }}>{profile.address || '—'}</div>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 16 }}>
              {(['city','district','state','pincode'] as (keyof Profile)[]).map(k => (
                <div key={k as string}>
                  <label style={lbl}>{String(k).charAt(0).toUpperCase() + String(k).slice(1)}</label>
                  {editMode ? <input value={(form[k] as string) || ''} onChange={e => set(k, e.target.value)} style={inp} onFocus={foc} onBlur={blr} />
                    : <div style={{ fontSize: 14, color: profile[k] ? '#052E16' : '#9CA3AF', padding: '10px 0' }}>{(profile[k] as string) || '—'}</div>}
                </div>
              ))}
            </div>

            <div>
              <label style={lbl}>About Yourself</label>
              {editMode ? <textarea rows={3} value={form.about_yourself || ''} onChange={e => set('about_yourself', e.target.value)} style={{ ...inp, resize: 'vertical' }} onFocus={foc} onBlur={blr} />
                : <div style={{ fontSize: 14, color: profile.about_yourself ? '#052E16' : '#9CA3AF', lineHeight: 1.6 }}>{profile.about_yourself || 'Not set'}</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VolunteerProfilePage;
