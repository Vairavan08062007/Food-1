import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { authAPI } from '../../services/api';

const CATEGORIES = ['COOKED', 'RAW', 'PACKAGED', 'BEVERAGES', 'OTHER'];
const UNITS = ['plates', 'kg', 'packets', 'litres', 'items'];

interface FormState {
  food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: string;  unit: string;          meals_count: string;
  description: string; cooking_time: string; pickup_deadline: string;
  pickup_address: string; city: string;
  latitude: string; longitude: string; contact_number: string;
}

const INIT: FormState = {
  food_name: '', food_category: 'COOKED', is_vegetarian: true,
  quantity: '', unit: 'plates', meals_count: '',
  description: '', cooking_time: '', pickup_deadline: '',
  pickup_address: '', city: '', latitude: '', longitude: '',
  contact_number: authAPI.getCurrentUser()?.phone || '',
};

const inp: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
  border: '2px solid #E5E7EB', outline: 'none', background: '#FAFAFA',
  color: '#1F2937', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box',
};
const lbl: React.CSSProperties = {
  display: 'block', fontWeight: 700, fontSize: 12, color: '#374151',
  marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em',
};
const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.target.style.borderColor = '#F59E0B';
  e.target.style.boxShadow = '0 0 0 3px rgba(245,159,11,0.1)';
  e.target.style.background = '#FFFFFF';
};
const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.target.style.borderColor = '#E5E7EB';
  e.target.style.boxShadow = 'none';
  e.target.style.background = '#FAFAFA';
};

const SH: React.FC<{ icon: string; title: string }> = ({ icon, title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '24px 0 14px', paddingBottom: 8, borderBottom: '2px solid #FEF3C7' }}>
    <span style={{ fontSize: 18 }}>{icon}</span>
    <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: 14, color: '#92400E', margin: 0 }}>{title}</h3>
  </div>
);

const PostDonationPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(INIT);
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [geoLoading, setGeoLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof FormState, v: string | boolean) =>
    setForm(p => ({ ...p, [k]: v }));

  const handlePhotos = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files).slice(0, 5 - photos.length);
    const newPhotos = [...photos, ...arr].slice(0, 5);
    setPhotos(newPhotos);
    setPreviews(newPhotos.map(f => URL.createObjectURL(f)));
  };

  const removePhoto = (i: number) => {
    const p = photos.filter((_, idx) => idx !== i);
    setPhotos(p);
    setPreviews(p.map(f => URL.createObjectURL(f)));
  };

  const detectLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        set('latitude', pos.coords.latitude.toFixed(6));
        set('longitude', pos.coords.longitude.toFixed(6));
        setGeoLoading(false);
      },
      () => { alert('Could not detect location.'); setGeoLoading(false); }
    );
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.food_name.trim()) e.food_name = 'Food name is required.';
    if (!form.quantity || isNaN(Number(form.quantity)) || Number(form.quantity) <= 0) e.quantity = 'Enter a valid quantity.';
    if (!form.meals_count || isNaN(Number(form.meals_count)) || Number(form.meals_count) <= 0) e.meals_count = 'Enter approx meals count.';
    if (!form.pickup_deadline) e.pickup_deadline = 'Pickup deadline is required.';
    else if (new Date(form.pickup_deadline) <= new Date()) e.pickup_deadline = 'Deadline must be in the future.';
    if (!form.pickup_address.trim()) e.pickup_address = 'Pickup address is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) { window.scrollTo(0, 0); return; }
    setSubmitting(true);

    const payload = {
      food_name:       form.food_name,
      food_category:   form.food_category,
      is_vegetarian:   form.is_vegetarian,
      quantity:        Number(form.quantity),
      unit:            form.unit,
      meals_count:     Number(form.meals_count),
      description:     form.description || null,
      cooking_time:    form.cooking_time ? new Date(form.cooking_time).toISOString() : null,
      pickup_deadline: new Date(form.pickup_deadline).toISOString(),
      pickup_address:  form.pickup_address,
      city:            form.city || null,
      latitude:        form.latitude ? Number(form.latitude) : null,
      longitude:       form.longitude ? Number(form.longitude) : null,
      contact_number:  form.contact_number || null,
    };

    const fd = new FormData();
    fd.append('data', JSON.stringify(payload));
    photos.forEach(p => fd.append('photos', p));

    try {
      await api.post('/donor/listings', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/donor/dashboard');
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      alert(detail || 'Failed to post donation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const errStyle: React.CSSProperties = { color: '#EF4444', fontSize: 12, marginTop: 4, fontWeight: 500 };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 6px' }}>
          Post Food Donation 🍱
        </h1>
        <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>Fill in the details about the food you want to donate. Fields marked <span style={{ color: '#EF4444' }}>*</span> are required.</p>
      </div>

      {Object.keys(errors).length > 0 && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 14, padding: '14px 18px', marginBottom: 24 }}>
          <p style={{ color: '#DC2626', fontWeight: 700, fontSize: 14, margin: '0 0 6px' }}>⚠️ Please fix these errors:</p>
          <ul style={{ color: '#DC2626', fontSize: 13, margin: 0, paddingLeft: 18 }}>
            {Object.values(errors).map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20 }}>

          <SH icon="🍛" title="Food Details" />

          {/* Food name */}
          <div style={{ marginBottom: 16 }}>
            <label style={lbl}>Food Name <span style={{ color: '#EF4444' }}>*</span></label>
            <input value={form.food_name} onChange={e => set('food_name', e.target.value)} placeholder="e.g. Biryani, Rice & Dal, Bread" style={{ ...inp, borderColor: errors.food_name ? '#EF4444' : '#E5E7EB' }} onFocus={onFocus} onBlur={onBlur} />
            {errors.food_name && <p style={errStyle}>⚠ {errors.food_name}</p>}
          </div>

          {/* Category + Veg toggle */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label style={lbl}>Category</label>
              <select value={form.food_category} onChange={e => set('food_category', e.target.value)} style={{ ...inp, cursor: 'pointer' }} onFocus={onFocus} onBlur={onBlur}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Food Type</label>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                {[{ v: true, label: '🥗 Vegetarian', color: '#059669' }, { v: false, label: '🍖 Non-Veg', color: '#EA580C' }].map(opt => (
                  <button key={String(opt.v)} type="button" onClick={() => set('is_vegetarian', opt.v)}
                    style={{ flex: 1, padding: '12px 8px', borderRadius: 10, border: `2px solid ${form.is_vegetarian === opt.v ? opt.color : '#E5E7EB'}`, background: form.is_vegetarian === opt.v ? (opt.v ? '#F0FDF4' : '#FFF7ED') : '#FAFAFA', color: form.is_vegetarian === opt.v ? opt.color : '#6B7280', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s' }}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quantity + Unit + Meals */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 16 }}>
            <div>
              <label style={lbl}>Quantity <span style={{ color: '#EF4444' }}>*</span></label>
              <input type="number" min="1" value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="200" style={{ ...inp, borderColor: errors.quantity ? '#EF4444' : '#E5E7EB' }} onFocus={onFocus} onBlur={onBlur} />
              {errors.quantity && <p style={errStyle}>⚠ {errors.quantity}</p>}
            </div>
            <div>
              <label style={lbl}>Unit</label>
              <select value={form.unit} onChange={e => set('unit', e.target.value)} style={{ ...inp, cursor: 'pointer' }} onFocus={onFocus} onBlur={onBlur}>
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Meals Count <span style={{ color: '#EF4444' }}>*</span></label>
              <input type="number" min="1" value={form.meals_count} onChange={e => set('meals_count', e.target.value)} placeholder="200" style={{ ...inp, borderColor: errors.meals_count ? '#EF4444' : '#E5E7EB' }} onFocus={onFocus} onBlur={onBlur} />
              {errors.meals_count && <p style={errStyle}>⚠ {errors.meals_count}</p>}
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={lbl}>Description</label>
            <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Additional details (e.g. Biryani with raita, freshly made, no onion...)"
              style={{ ...inp, resize: 'vertical' }} onFocus={onFocus} onBlur={onBlur} />
          </div>

          {/* Times */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 0 }}>
            <div>
              <label style={lbl}>Cooking Time</label>
              <input type="datetime-local" value={form.cooking_time} onChange={e => set('cooking_time', e.target.value)} style={inp} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label style={lbl}>Pickup Deadline <span style={{ color: '#EF4444' }}>*</span></label>
              <input type="datetime-local" value={form.pickup_deadline} onChange={e => set('pickup_deadline', e.target.value)} style={{ ...inp, borderColor: errors.pickup_deadline ? '#EF4444' : '#E5E7EB' }} onFocus={onFocus} onBlur={onBlur} />
              {errors.pickup_deadline && <p style={errStyle}>⚠ {errors.pickup_deadline}</p>}
            </div>
          </div>
        </div>

        {/* Location card */}
        <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 20 }}>
          <SH icon="📍" title="Pickup Location" />
          <div style={{ marginBottom: 16 }}>
            <label style={lbl}>Street Address <span style={{ color: '#EF4444' }}>*</span></label>
            <input value={form.pickup_address} onChange={e => set('pickup_address', e.target.value)} placeholder="Full pickup address (street, landmark...)" style={{ ...inp, borderColor: errors.pickup_address ? '#EF4444' : '#E5E7EB' }} onFocus={onFocus} onBlur={onBlur} />
            {errors.pickup_address && <p style={errStyle}>⚠ {errors.pickup_address}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'end' }}>
            <div>
              <label style={lbl}>City</label>
              <input value={form.city} onChange={e => set('city', e.target.value)} placeholder="Madurai" style={inp} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label style={lbl}>Contact Number</label>
              <input value={form.contact_number} onChange={e => set('contact_number', e.target.value)} placeholder="Pre-filled from profile" style={inp} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <button type="button" onClick={detectLocation} title="Auto-detect location"
              style={{ padding: '11px 16px', borderRadius: 10, border: '2px solid #F59E0B', background: '#FFFBEB', color: '#92400E', cursor: 'pointer', fontSize: 20, marginBottom: 2 }}>
              {geoLoading ? '⏳' : '📍'}
            </button>
          </div>
          {(form.latitude || form.longitude) && (
            <div style={{ marginTop: 10, fontSize: 12, color: '#6B7280', background: '#F0FDF4', borderRadius: 8, padding: '8px 12px' }}>
              ✅ Location detected: {form.latitude}, {form.longitude}
            </div>
          )}
        </div>

        {/* Photos card */}
        <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 28 }}>
          <SH icon="📸" title="Food Photos (up to 5)" />
          <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={e => handlePhotos(e.target.files)} />

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {previews.map((src, i) => (
              <div key={i} style={{ position: 'relative', width: 110, height: 110 }}>
                <img src={src} alt="" style={{ width: 110, height: 110, objectFit: 'cover', borderRadius: 12, border: i === 0 ? '3px solid #F59E0B' : '2px solid #E5E7EB' }} />
                {i === 0 && <div style={{ position: 'absolute', bottom: 4, left: 4, fontSize: 10, fontWeight: 700, background: '#F59E0B', color: '#FFF', borderRadius: 4, padding: '1px 6px' }}>MAIN</div>}
                <button type="button" onClick={() => removePhoto(i)}
                  style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: '#DC2626', color: '#FFF', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
              </div>
            ))}
            {photos.length < 5 && (
              <button type="button" onClick={() => fileRef.current?.click()}
                style={{ width: 110, height: 110, borderRadius: 12, border: '2px dashed #D1D5DB', background: '#FAFAFA', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', gap: 6, transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#F59E0B'; e.currentTarget.style.background = '#FFFBEB'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#D1D5DB'; e.currentTarget.style.background = '#FAFAFA'; }}>
                <span style={{ fontSize: 28 }}>📸</span>
                <span style={{ fontSize: 11, fontWeight: 600 }}>Add Photo</span>
              </button>
            )}
          </div>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 10 }}>First photo will be the main display image. Max 5 photos.</p>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" onClick={() => navigate('/donor/dashboard')}
            style={{ flex: 1, padding: '15px', borderRadius: 14, border: '2px solid #E5E7EB', background: '#FFF', color: '#374151', fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
            ← Cancel
          </button>
          <button type="submit" disabled={submitting}
            style={{ flex: 3, padding: '15px', borderRadius: 14, border: 'none', background: submitting ? '#D1D5DB' : 'linear-gradient(135deg,#F59E0B,#FF9500)', color: submitting ? '#6B7280' : '#1C1917', fontWeight: 800, fontSize: 16, cursor: submitting ? 'not-allowed' : 'pointer', boxShadow: submitting ? 'none' : '0 4px 18px rgba(245,159,11,0.35)', fontFamily: 'Inter, sans-serif', transition: 'all 0.2s' }}>
            {submitting ? '⏳ Posting...' : '🚀 Post Food Donation'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostDonationPage;
