import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/AuthLayout';
import SignupProgress from '../../components/SignupProgress';
import { useSignup } from '../../context/SignupContext';

/* ─── Shared field helpers ─────────────────────────────────────────────────── */

const inp = (err?: string) => ({
  width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
  border: `2px solid ${err ? '#EF4444' : '#E5E7EB'}`, outline: 'none',
  background: '#FAFAFA', color: '#1F2937', fontFamily: 'Inter, sans-serif',
  boxSizing: 'border-box' as const, transition: 'border-color 0.2s',
});

const F: React.FC<{
  label: string; id: string; type?: string; placeholder?: string;
  value: string; onChange: (v: string) => void; err?: string; req?: boolean; hint?: string;
}> = ({ label, id, type = 'text', placeholder, value, onChange, err, req, hint }) => (
  <div style={{ marginBottom: 14 }}>
    <label htmlFor={id} style={{ display: 'block', fontWeight: 600, fontSize: 12, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}{req && <span style={{ color: '#EF4444', marginLeft: 2 }}>*</span>}
    </label>
    <input id={id} type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
      style={inp(err)}
      onFocus={e => { e.target.style.borderColor = '#F59E0B'; e.target.style.boxShadow = '0 0 0 3px rgba(245,159,11,0.1)'; e.target.style.background = '#FFF'; }}
      onBlur={e => { e.target.style.borderColor = err ? '#EF4444' : '#E5E7EB'; e.target.style.boxShadow = 'none'; e.target.style.background = '#FAFAFA'; }}
    />
    {hint && !err && <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3 }}>{hint}</p>}
    {err && <p style={{ fontSize: 11, color: '#EF4444', marginTop: 3 }}>{err}</p>}
  </div>
);

const S: React.FC<{
  label: string; id: string; value: string; opts: { v: string; l: string }[];
  onChange: (v: string) => void; err?: string; req?: boolean;
}> = ({ label, id, value, opts, onChange, err, req }) => (
  <div style={{ marginBottom: 14 }}>
    <label htmlFor={id} style={{ display: 'block', fontWeight: 600, fontSize: 12, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}{req && <span style={{ color: '#EF4444', marginLeft: 2 }}>*</span>}
    </label>
    <select id={id} value={value} onChange={e => onChange(e.target.value)}
      style={{ ...inp(err), cursor: 'pointer', color: value ? '#1F2937' : '#9CA3AF' }}>
      <option value="">Select {label}</option>
      {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
    {err && <p style={{ fontSize: 11, color: '#EF4444', marginTop: 3 }}>{err}</p>}
  </div>
);

const Row2: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>{children}</div>
);

const SH: React.FC<{ icon: string; title: string }> = ({ icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '20px 0 14px', paddingBottom: 8, borderBottom: '2px solid #FEF3C7' }}>
    <span style={{ fontSize: 16 }}>{icon}</span>
    <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 14, color: '#92400E', margin: 0 }}>{title}</h3>
  </div>
);

/* ─── Location detect ─────────────────────────────────────────────────────── */
const useGeolocate = (onLat: (v: string) => void, onLng: (v: string) => void) => {
  const [loading, setLoading] = useState(false);
  const detect = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { onLat(pos.coords.latitude.toFixed(6)); onLng(pos.coords.longitude.toFixed(6)); setLoading(false); },
      () => { alert('Unable to detect location.'); setLoading(false); }
    );
  };
  return { detect, loading };
};

/* ─── DONOR FORM ─────────────────────────────────────────────────────────── */
const DonorForm: React.FC<{ vals: Record<string, string>; set: (k: string, v: string) => void; errs: Record<string, string> }> = ({ vals, set, errs }) => {
  const { detect, loading } = useGeolocate(v => set('latitude', v), v => set('longitude', v));
  return (
    <>
      <SH icon="🍱" title="Donor Classification" />
      <S id="df-dtype" label="Donor Type" value={vals.donorType || ''} onChange={v => set('donorType', v)} err={errs.donorType} req
        opts={['HOTEL','RESTAURANT','MARRIAGE_HALL','INDIVIDUAL','EVENT_ORGANIZER','HOUSEHOLD'].map(v => ({ v, l: v.replace('_',' ') }))} />
      <Row2>
        <F id="df-org" label="Organization Name" placeholder="Hotel / Org name" value={vals.organizationName || ''} onChange={v => set('organizationName', v)} err={errs.organizationName} />
        <F id="df-cp" label="Contact Person" placeholder="Name" value={vals.contactPersonName || ''} onChange={v => set('contactPersonName', v)} err={errs.contactPersonName} />
      </Row2>
      <F id="df-alt" label="Alternate Phone" type="tel" placeholder="Alternate number" value={vals.alternatePhone || ''} onChange={v => set('alternatePhone', v)} />

      <SH icon="📍" title="Address" />
      <F id="df-addr" label="Street Address" placeholder="Street / Area / Landmark" value={vals.address || ''} onChange={v => set('address', v)} req />
      <Row2>
        <F id="df-city" label="City" placeholder="City" value={vals.city || ''} onChange={v => set('city', v)} err={errs.city} req />
        <F id="df-dist" label="District" placeholder="District" value={vals.district || ''} onChange={v => set('district', v)} />
      </Row2>
      <Row2>
        <F id="df-state" label="State" placeholder="State" value={vals.state || ''} onChange={v => set('state', v)} err={errs.state} req />
        <F id="df-pin" label="Pincode" placeholder="600001" value={vals.pincode || ''} onChange={v => set('pincode', v)} err={errs.pincode} req />
      </Row2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end', marginBottom: 14 }}>
        <F id="df-lat" label="Latitude" placeholder="Auto-detect" value={vals.latitude || ''} onChange={v => set('latitude', v)} />
        <F id="df-lng" label="Longitude" placeholder="Auto-detect" value={vals.longitude || ''} onChange={v => set('longitude', v)} />
        <button type="button" onClick={detect} title="Use current location" style={{ padding: '11px 14px', borderRadius: 10, border: '2px solid #F59E0B', background: '#FFFBEB', color: '#92400E', cursor: 'pointer', fontSize: 20, marginBottom: 14, flexShrink: 0 }}>
          {loading ? '⏳' : '📍'}
        </button>
      </div>

      <SH icon="📋" title="Additional Info" />
      <F id="df-lic" label="Food License Number" placeholder="Optional" value={vals.foodLicenseNumber || ''} onChange={v => set('foodLicenseNumber', v)} hint="Optional – upload document later" />
      <div style={{ marginBottom: 14 }}>
        <label style={{ display: 'block', fontWeight: 600, fontSize: 12, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Description</label>
        <textarea rows={3} placeholder="About your organization..." value={vals.description || ''} onChange={e => set('description', e.target.value)}
          style={{ width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14, border: '2px solid #E5E7EB', outline: 'none', background: '#FAFAFA', fontFamily: 'Inter, sans-serif', resize: 'vertical', boxSizing: 'border-box' as const }} />
      </div>
    </>
  );
};

/* ─── RECEIVER FORM ──────────────────────────────────────────────────────── */
const ReceiverForm: React.FC<{ vals: Record<string, string>; set: (k: string, v: string) => void; errs: Record<string, string> }> = ({ vals, set, errs }) => {
  const { detect, loading } = useGeolocate(v => set('latitude', v), v => set('longitude', v));
  return (
    <>
      <SH icon="🏛️" title="Organization Information" />
      <S id="rf-otype" label="Organization Type" value={vals.organizationType || ''} onChange={v => set('organizationType', v)} err={errs.organizationType} req
        opts={['NGO','ORPHANAGE','OLD_AGE_HOME','SHELTER','COMMUNITY_CENTER'].map(v => ({ v, l: v.replace(/_/g,' ') }))} />
      <Row2>
        <F id="rf-org" label="Organization Name" placeholder="Foundation name" value={vals.organizationName || ''} onChange={v => set('organizationName', v)} err={errs.organizationName} req />
        <F id="rf-reg" label="Registration No." placeholder="NGO-TN-001" value={vals.registrationNumber || ''} onChange={v => set('registrationNumber', v)} err={errs.registrationNumber} req />
      </Row2>
      <Row2>
        <F id="rf-cp" label="Contact Person" placeholder="Name" value={vals.contactPersonName || ''} onChange={v => set('contactPersonName', v)} err={errs.contactPersonName} req />
        <F id="rf-des" label="Designation" placeholder="Director / Manager" value={vals.designation || ''} onChange={v => set('designation', v)} err={errs.designation} req />
      </Row2>
      <F id="rf-alt" label="Alternate Phone" type="tel" placeholder="Alternate number" value={vals.alternatePhone || ''} onChange={v => set('alternatePhone', v)} />

      <SH icon="📍" title="Address" />
      <F id="rf-addr" label="Street Address" placeholder="Street / Area" value={vals.address || ''} onChange={v => set('address', v)} req />
      <Row2>
        <F id="rf-city" label="City" placeholder="City" value={vals.city || ''} onChange={v => set('city', v)} err={errs.city} req />
        <F id="rf-dist" label="District" placeholder="District" value={vals.district || ''} onChange={v => set('district', v)} />
      </Row2>
      <Row2>
        <F id="rf-state" label="State" placeholder="State" value={vals.state || ''} onChange={v => set('state', v)} err={errs.state} req />
        <F id="rf-pin" label="Pincode" placeholder="600001" value={vals.pincode || ''} onChange={v => set('pincode', v)} err={errs.pincode} req />
      </Row2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end', marginBottom: 14 }}>
        <F id="rf-lat" label="Latitude" placeholder="Auto-detect" value={vals.latitude || ''} onChange={v => set('latitude', v)} />
        <F id="rf-lng" label="Longitude" placeholder="Auto-detect" value={vals.longitude || ''} onChange={v => set('longitude', v)} />
        <button type="button" onClick={detect} style={{ padding: '11px 14px', borderRadius: 10, border: '2px solid #F59E0B', background: '#FFFBEB', color: '#92400E', cursor: 'pointer', fontSize: 20, marginBottom: 14 }}>
          {loading ? '⏳' : '📍'}
        </button>
      </div>

      <SH icon="📊" title="Capacity" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        <F id="rf-psd" label="People / Day" type="number" placeholder="150" value={vals.peopleServedPerDay || ''} onChange={v => set('peopleServedPerDay', v)} err={errs.peopleServedPerDay} req />
        <F id="rf-ch" label="Children" type="number" placeholder="50" value={vals.childrenCount || ''} onChange={v => set('childrenCount', v)} />
        <F id="rf-ad" label="Adults" type="number" placeholder="100" value={vals.adultCount || ''} onChange={v => set('adultCount', v)} />
      </div>
      <div style={{ marginBottom: 14 }}>
        <label style={{ display: 'block', fontWeight: 600, fontSize: 12, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Description</label>
        <textarea rows={3} placeholder="About your organization..." value={vals.description || ''} onChange={e => set('description', e.target.value)}
          style={{ width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14, border: '2px solid #E5E7EB', outline: 'none', background: '#FAFAFA', fontFamily: 'Inter, sans-serif', resize: 'vertical', boxSizing: 'border-box' as const }} />
      </div>
    </>
  );
};

/* ─── VOLUNTEER FORM ─────────────────────────────────────────────────────── */
const AV_OPTS = [
  { v: 'MORNING', l: '🌅 Morning' }, { v: 'AFTERNOON', l: '☀️ Afternoon' },
  { v: 'EVENING', l: '🌆 Evening' }, { v: 'WEEKENDS', l: '📅 Weekends' },
];
const VolunteerForm: React.FC<{ vals: Record<string, string>; avail: string[]; set: (k: string, v: string) => void; toggleAv: (v: string) => void; errs: Record<string, string> }> = ({ vals, avail, set, toggleAv, errs }) => (
  <>
    <SH icon="👤" title="Personal Information" />
    <Row2>
      <S id="vf-gen" label="Gender" value={vals.gender || ''} onChange={v => set('gender', v)} err={errs.gender} req
        opts={[{ v: 'MALE', l: 'Male' }, { v: 'FEMALE', l: 'Female' }, { v: 'OTHER', l: 'Other' }]} />
      <F id="vf-dob" label="Date of Birth" type="date" value={vals.dateOfBirth || ''} onChange={v => set('dateOfBirth', v)} err={errs.dateOfBirth} req />
    </Row2>
    <Row2>
      <S id="vf-bg" label="Blood Group" value={vals.bloodGroup || ''} onChange={v => set('bloodGroup', v)}
        opts={['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(v => ({ v, l: v }))} />
      <F id="vf-occ" label="Occupation" placeholder="Student / Engineer" value={vals.occupation || ''} onChange={v => set('occupation', v)} />
    </Row2>
    <F id="vf-col" label="College / Company" placeholder="Institution or company name" value={vals.collegeOrCompany || ''} onChange={v => set('collegeOrCompany', v)} />

    <SH icon="📍" title="Address" />
    <F id="vf-addr" label="Street Address" placeholder="Street / Area" value={vals.address || ''} onChange={v => set('address', v)} req />
    <Row2>
      <F id="vf-city" label="City" placeholder="City" value={vals.city || ''} onChange={v => set('city', v)} err={errs.city} req />
      <F id="vf-dist" label="District" placeholder="District" value={vals.district || ''} onChange={v => set('district', v)} />
    </Row2>
    <Row2>
      <F id="vf-state" label="State" placeholder="State" value={vals.state || ''} onChange={v => set('state', v)} err={errs.state} req />
      <F id="vf-pin" label="Pincode" placeholder="600001" value={vals.pincode || ''} onChange={v => set('pincode', v)} err={errs.pincode} req />
    </Row2>

    <SH icon="🚗" title="Vehicle Information" />
    <S id="vf-vt" label="Vehicle Type" value={vals.vehicleType || 'NONE'} onChange={v => set('vehicleType', v)}
      opts={[{ v: 'NONE', l: 'None' }, { v: 'BIKE', l: '🏍️ Bike' }, { v: 'CAR', l: '🚗 Car' }, { v: 'CYCLE', l: '🚲 Cycle' }, { v: 'AUTO', l: '🛺 Auto' }]} />
    {vals.vehicleType && vals.vehicleType !== 'NONE' && (
      <Row2>
        <F id="vf-vnum" label="Vehicle Number" placeholder="TN 01 AB 1234" value={vals.vehicleNumber || ''} onChange={v => set('vehicleNumber', v)} />
        <F id="vf-lic" label="Driving License" placeholder="Optional" value={vals.drivingLicenseNumber || ''} onChange={v => set('drivingLicenseNumber', v)} hint="Optional" />
      </Row2>
    )}

    <SH icon="🆘" title="Emergency Contact" />
    <Row2>
      <F id="vf-en" label="Emergency Contact Name" placeholder="Name" value={vals.emergencyContactName || ''} onChange={v => set('emergencyContactName', v)} err={errs.emergencyContactName} req />
      <F id="vf-er" label="Relationship" placeholder="Father / Mother" value={vals.relationship || ''} onChange={v => set('relationship', v)} err={errs.relationship} req />
    </Row2>
    <F id="vf-ep" label="Emergency Phone" type="tel" placeholder="9876543210" value={vals.emergencyContactNumber || ''} onChange={v => set('emergencyContactNumber', v)} err={errs.emergencyContactNumber} req />

    <SH icon="🕐" title="Availability" />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
      {AV_OPTS.map(o => (
        <label key={o.v} style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
          borderRadius: 10, border: `2px solid ${avail.includes(o.v) ? '#F59E0B' : '#E5E7EB'}`,
          background: avail.includes(o.v) ? '#FFFBEB' : '#FAFAFA', cursor: 'pointer', transition: 'all 0.2s',
        }}>
          <input type="checkbox" checked={avail.includes(o.v)} onChange={() => toggleAv(o.v)} style={{ accentColor: '#F59E0B', width: 16, height: 16 }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: avail.includes(o.v) ? '#92400E' : '#374151' }}>{o.l}</span>
        </label>
      ))}
    </div>

    <SH icon="📝" title="About Yourself" />
    <div style={{ marginBottom: 14 }}>
      <textarea rows={3} placeholder="Tell us why you want to volunteer with FoodShare..." value={vals.aboutYourself || ''} onChange={e => set('aboutYourself', e.target.value)}
        style={{ width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14, border: '2px solid #E5E7EB', outline: 'none', background: '#FAFAFA', fontFamily: 'Inter, sans-serif', resize: 'vertical', boxSizing: 'border-box' as const }} />
    </div>
  </>
);

/* ─── DETAILS PAGE ────────────────────────────────────────────────────────── */
const DetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setDetails } = useSignup();
  const [vals, setVals] = useState<Record<string, string>>(state.details as Record<string, string>);
  const [avail, setAvail] = useState<string[]>((state.details as { availability?: string[] }).availability || []);
  const [errs, setErrs] = useState<Record<string, string>>({});

  React.useEffect(() => { if (!state.role) navigate('/signup'); }, [state.role, navigate]);

  const set = (k: string, v: string) => setVals(p => ({ ...p, [k]: v }));
  const toggleAv = (v: string) => setAvail(p => p.includes(v) ? p.filter(a => a !== v) : [...p, v]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!vals.city?.trim()) e.city = 'City is required';
    if (!vals.state?.trim()) e.state = 'State is required';
    if (!vals.pincode?.trim()) e.pincode = 'Pincode is required';

    if (state.role === 'DONOR' && !vals.donorType) e.donorType = 'Donor type is required';
    if (state.role === 'RECEIVER') {
      if (!vals.organizationType) e.organizationType = 'Organization type is required';
      if (!vals.organizationName?.trim()) e.organizationName = 'Organization name is required';
      if (!vals.registrationNumber?.trim()) e.registrationNumber = 'Registration number is required';
      if (!vals.contactPersonName?.trim()) e.contactPersonName = 'Contact person is required';
      if (!vals.designation?.trim()) e.designation = 'Designation is required';
      if (!vals.peopleServedPerDay) e.peopleServedPerDay = 'Required';
    }
    if (state.role === 'VOLUNTEER') {
      if (!vals.gender) e.gender = 'Gender is required';
      if (!vals.dateOfBirth) e.dateOfBirth = 'Date of birth is required';
      if (!vals.emergencyContactName?.trim()) e.emergencyContactName = 'Required';
      if (!vals.relationship?.trim()) e.relationship = 'Required';
      if (!vals.emergencyContactNumber?.trim()) e.emergencyContactNumber = 'Required';
    }
    return e;
  };

  const handleNext = () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrs(e); window.scrollTo(0, 0); return; }
    setDetails({ ...vals, availability: avail } as Record<string, unknown>);
    navigate('/signup/documents');
  };

  const ROLE_TITLE: Record<string, string> = { DONOR: '🍱 Donor Details', RECEIVER: '🏛️ Organization Details', VOLUNTEER: '🚴 Volunteer Details' };

  return (
    <AuthLayout maxWidth={680}>
      <div>
        <SignupProgress currentStep={3} />
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', marginBottom: 6 }}>
            {state.role ? ROLE_TITLE[state.role] : 'Role Details'}
          </h1>
          <p style={{ color: '#78716C', fontSize: 14 }}>Fill in your specific information. Fields marked * are required.</p>
        </div>

        {Object.keys(errs).length > 0 && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
            <p style={{ color: '#DC2626', fontSize: 13, margin: 0, fontWeight: 600 }}>⚠️ Please fix the following errors:</p>
            <ul style={{ color: '#DC2626', fontSize: 13, margin: '8px 0 0', paddingLeft: 20 }}>
              {Object.values(errs).map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </div>
        )}

        <div>
          {state.role === 'DONOR' && <DonorForm vals={vals} set={set} errs={errs} />}
          {state.role === 'RECEIVER' && <ReceiverForm vals={vals} set={set} errs={errs} />}
          {state.role === 'VOLUNTEER' && <VolunteerForm vals={vals} avail={avail} set={set} toggleAv={toggleAv} errs={errs} />}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 20, paddingTop: 16, borderTop: '1px solid #F3F4F6' }}>
          <button type="button" onClick={() => navigate('/signup/account')} style={{ flex: 1, padding: '14px', borderRadius: 12, border: '2px solid #E5E7EB', background: 'white', color: '#374151', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            ← Back
          </button>
          <button type="button" onClick={handleNext} style={{ flex: 2, padding: '14px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 16px rgba(245,159,11,0.35)', fontFamily: 'Inter, sans-serif' }}>
            Continue →
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};

export default DetailsPage;
