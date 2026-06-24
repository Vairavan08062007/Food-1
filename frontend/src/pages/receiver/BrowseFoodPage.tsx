import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

interface Listing {
  id: string; food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: number; unit: string; meals_count: number; pickup_deadline: string;
  pickup_address: string; city: string | null; status: string; created_at: string;
  description: string | null;
  photos: { photo_path: string; is_primary: boolean }[];
  donor: { full_name: string; phone_number: string; organization_name: string | null; city: string | null } | null;
}

const CATEGORIES = ['All', 'COOKED', 'RAW', 'PACKAGED', 'BEVERAGES', 'OTHER'];
const CAT_ICONS: Record<string, string> = { COOKED: '🍛', RAW: '🥬', PACKAGED: '📦', BEVERAGES: '🥤', OTHER: '🍱', All: '📋' };

const timeLeft = (d: string) => {
  const diff = new Date(d).getTime() - Date.now();
  if (diff <= 0) return { label: 'Expired', urgent: true };
  const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000);
  return { label: h > 0 ? `${h}h ${m}m left` : `${m}m left`, urgent: diff < 7200000 };
};

const BrowseFoodPage: React.FC = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const [showModal, setShowModal] = useState<Listing | null>(null);

  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [isVeg, setIsVeg] = useState<'all' | 'veg' | 'nonveg'>('all');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (city.trim()) params.city = city.trim();
      if (search.trim()) params.search = search.trim();
      if (category !== 'All') params.category = category;
      if (isVeg === 'veg') params.is_veg = 'true';
      if (isVeg === 'nonveg') params.is_veg = 'false';
      const res = await api.get('/receiver/browse', { params });
      setListings(res.data.listings);
      setTotal(res.data.total);
    } catch { showToast('Failed to load listings.'); }
    finally { setLoading(false); }
  }, [city, search, category, isVeg]);

  useEffect(() => { load(); }, [load]);

  const handleAccept = async (listing: Listing, pickup_type: string) => {
    setAccepting(listing.id);
    setShowModal(null);
    try {
      const fd = new FormData();
      fd.append('pickup_type', pickup_type);
      await api.post(`/receiver/listings/${listing.id}/accept`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      showToast(`✅ "${listing.food_name}" accepted! Check My Requests.`);
      load();
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(d || 'Could not accept. Try again.');
    } finally { setAccepting(null); }
  };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, background: '#0C1A2E', color: '#FFF', padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>{toast}</div>
      )}

      {/* Accept Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9998, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowModal(null)}>
          <div style={{ background: '#FFF', borderRadius: 20, padding: '32px', width: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#0C1A2E', marginBottom: 8 }}>Accept Donation</h2>
            <p style={{ color: '#64748B', fontSize: 14, marginBottom: 24 }}>
              <strong>{showModal.food_name}</strong> — {showModal.quantity} {showModal.unit} (~{showModal.meals_count} meals)<br />
              📍 {showModal.city || showModal.pickup_address}
            </p>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#374151', marginBottom: 16 }}>How will you collect the food?</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button onClick={() => handleAccept(showModal, 'SELF_PICKUP')}
                style={{ padding: '16px', borderRadius: 14, border: '2px solid #0EA5E9', background: '#F0F9FF', color: '#0C4A6E', fontWeight: 800, fontSize: 15, cursor: 'pointer', textAlign: 'left' }}>
                🚗 Self Pickup
                <div style={{ fontSize: 12, fontWeight: 400, color: '#64748B', marginTop: 4 }}>Our team will go and collect from the donor location.</div>
              </button>
              <button onClick={() => handleAccept(showModal, 'VOLUNTEER_REQUESTED')}
                style={{ padding: '16px', borderRadius: 14, border: '2px solid #F59E0B', background: '#FFFBEB', color: '#92400E', fontWeight: 800, fontSize: 15, cursor: 'pointer', textAlign: 'left' }}>
                🚴 Request Volunteer
                <div style={{ fontSize: 12, fontWeight: 400, color: '#78716C', marginTop: 4 }}>A FoodShare volunteer will pick and deliver to us.</div>
              </button>
              <button onClick={() => setShowModal(null)}
                style={{ padding: '12px', borderRadius: 12, border: '1.5px solid #E2E8F0', background: '#FFF', color: '#64748B', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#0C1A2E', margin: '0 0 6px' }}>Browse Food 🔍</h1>
        <p style={{ color: '#64748B', fontSize: 14, margin: 0 }}>{total} available donation{total !== 1 ? 's' : ''} near you</p>
      </div>

      {/* Filters */}
      <div style={{ background: '#FFF', borderRadius: 16, padding: '20px 24px', border: '1.5px solid #E2E8F0', marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search food name..." style={{ flex: 2, minWidth: 180, padding: '10px 14px', borderRadius: 10, border: '2px solid #E2E8F0', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }}
          onFocus={e => e.target.style.borderColor = '#0EA5E9'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
        <input value={city} onChange={e => setCity(e.target.value)} placeholder="📍 City..." style={{ flex: 1, minWidth: 140, padding: '10px 14px', borderRadius: 10, border: '2px solid #E2E8F0', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }}
          onFocus={e => e.target.style.borderColor = '#0EA5E9'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
        <div style={{ display: 'flex', gap: 6 }}>
          {(['all', 'veg', 'nonveg'] as const).map(v => (
            <button key={v} onClick={() => setIsVeg(v)} style={{ padding: '9px 14px', borderRadius: 50, border: `2px solid ${isVeg === v ? '#0EA5E9' : '#E2E8F0'}`, background: isVeg === v ? '#EFF6FF' : '#FFF', color: isVeg === v ? '#0369A1' : '#64748B', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
              {v === 'all' ? '🍱 All' : v === 'veg' ? '🥗 Veg' : '🍖 Non-Veg'}
            </button>
          ))}
        </div>
      </div>

      {/* Category chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)} style={{ padding: '8px 16px', borderRadius: 50, border: `2px solid ${category === c ? '#0EA5E9' : '#E2E8F0'}`, background: category === c ? '#EFF6FF' : '#FFF', color: category === c ? '#0369A1' : '#64748B', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
            {CAT_ICONS[c]} {c === 'All' ? 'All' : c.charAt(0) + c.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748B' }}>⏳ Loading...</div>}

      {!loading && listings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px', background: '#FFF', borderRadius: 20, border: '1.5px solid #E2E8F0' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🍱</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#0C1A2E', marginBottom: 8 }}>No food available right now</h2>
          <p style={{ color: '#64748B', fontSize: 14 }}>Check back soon or clear your filters to see more listings.</p>
        </div>
      )}

      {/* Food Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18 }}>
        {listings.map(listing => {
          const photo = listing.photos.find(p => p.is_primary) || listing.photos[0];
          const tl = timeLeft(listing.pickup_deadline);
          const isAccepting = accepting === listing.id;
          return (
            <div key={listing.id} style={{ background: '#FFF', borderRadius: 20, overflow: 'hidden', border: `1.5px solid ${tl.urgent ? '#FED7AA' : '#E2E8F0'}`, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'; }}>
              {/* Photo */}
              <div style={{ height: 170, background: '#F0F9FF', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                {photo ? <img src={`http://localhost:8000/${photo.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 52 }}>{CAT_ICONS[listing.food_category] || '🍱'}</span>}
                {/* Veg badge */}
                <div style={{ position: 'absolute', top: 10, left: 10, background: listing.is_vegetarian ? '#F0FDF4' : '#FFF7ED', border: `1px solid ${listing.is_vegetarian ? '#A7F3D0' : '#FED7AA'}`, borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: listing.is_vegetarian ? '#15803D' : '#C2410C' }}>
                  {listing.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}
                </div>
                {/* Urgent badge */}
                {tl.urgent && (
                  <div style={{ position: 'absolute', top: 10, right: 10, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: '#DC2626' }}>⚠️ Urgent</div>
                )}
                {/* Category chip */}
                <div style={{ position: 'absolute', bottom: 8, right: 10, background: 'rgba(0,0,0,0.55)', borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#FFF' }}>
                  {CAT_ICONS[listing.food_category]} {listing.food_category}
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: '16px 18px 18px' }}>
                <h3 style={{ fontWeight: 800, fontSize: 17, color: '#0C1A2E', margin: '0 0 6px' }}>{listing.food_name}</h3>
                {listing.description && (
                  <p style={{ fontSize: 12, color: '#64748B', margin: '0 0 10px', lineHeight: 1.5, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{listing.description}</p>
                )}
                <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                  <div style={{ flex: 1, background: '#F8FAFC', borderRadius: 10, padding: '8px 10px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#0EA5E9' }}>{listing.quantity}</div>
                    <div style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>{listing.unit.toUpperCase()}</div>
                  </div>
                  <div style={{ flex: 1, background: '#F8FAFC', borderRadius: 10, padding: '8px 10px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#0EA5E9' }}>~{listing.meals_count}</div>
                    <div style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>MEALS</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: '#475569', marginBottom: 3 }}>📍 {listing.city || listing.pickup_address}</div>
                <div style={{ fontSize: 12, color: '#475569', marginBottom: 3 }}>🏢 {listing.donor?.organization_name || listing.donor?.full_name}</div>
                <div style={{ fontSize: 12, color: tl.urgent ? '#DC2626' : '#475569', fontWeight: tl.urgent ? 700 : 400, marginBottom: 14 }}>⏰ {tl.label}</div>

                <button disabled={isAccepting} onClick={() => setShowModal(listing)}
                  style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: isAccepting ? '#E2E8F0' : 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: isAccepting ? '#94A3B8' : '#FFF', fontWeight: 800, fontSize: 14, cursor: isAccepting ? 'not-allowed' : 'pointer', transition: 'all 0.2s', fontFamily: 'Inter, sans-serif' }}>
                  {isAccepting ? '⏳ Accepting...' : '✋ Accept This Donation'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BrowseFoodPage;
