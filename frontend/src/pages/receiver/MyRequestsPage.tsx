import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Listing {
  id: string; food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: number; unit: string; meals_count: number;
  pickup_deadline: string; pickup_address: string; city: string | null;
  status: string; accepted_at: string | null; created_at: string;
  photos: { photo_path: string; is_primary: boolean }[];
  donor: { full_name: string; phone_number: string; organization_name: string | null } | null;
}

const STATUS_CFG: Record<string, { color: string; bg: string; border: string; label: string; step: number }> = {
  SELF_PICKUP:         { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', label: '🚗 Self Pickup',    step: 1 },
  VOLUNTEER_REQUESTED: { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', label: '🙏 Volunteer Needed', step: 1 },
  VOLUNTEER_ASSIGNED:  { color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD', label: '🚴 Volunteer Assigned', step: 2 },
  PICKUP_IN_PROGRESS:  { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA', label: '🚚 In Transit',     step: 3 },
  DELIVERED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '✅ Delivered',      step: 4 },
  COMPLETED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '🎉 Completed',      step: 4 },
};

const FILTERS = ['ALL', 'SELF_PICKUP', 'VOLUNTEER_REQUESTED', 'VOLUNTEER_ASSIGNED', 'PICKUP_IN_PROGRESS', 'DELIVERED', 'COMPLETED'];
const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const MyRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(false);
  const [filter, setFilter]     = useState('ALL');
  const [toast, setToast]       = useState('');
  const [marking, setMarking]   = useState<string | null>(null);

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'ALL') params.status = filter;
      const res = await api.get('/receiver/requests', { params });
      setListings(res.data.listings);
      setTotal(res.data.total);
    } catch { showToast('Failed to load.'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const markReceived = async (id: string, name: string) => {
    if (!window.confirm(`Mark "${name}" as received?`)) return;
    setMarking(id);
    try {
      await api.post(`/receiver/listings/${id}/mark-received`);
      showToast(`✅ "${name}" marked as received!`);
      load();
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(d || 'Could not update.');
    } finally { setMarking(null); }
  };

  const STEPS = ['Accepted', 'Volunteer Assigned', 'Pickup In Progress', 'Delivered'];

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, background: '#0C1A2E', color: '#FFF', padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>{toast}</div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#0C1A2E', margin: '0 0 6px' }}>My Requests 📋</h1>
          <p style={{ color: '#64748B', fontSize: 14, margin: 0 }}>{total} request{total !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => navigate('/receiver/browse')} style={{ padding: '12px 22px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#FFF', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(14,165,233,0.3)' }}>
          🔍 Browse More
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {FILTERS.map(f => {
          const sc = f !== 'ALL' ? STATUS_CFG[f] : null;
          return (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '8px 16px', borderRadius: 50, border: `2px solid ${filter === f ? '#0EA5E9' : '#E2E8F0'}`, background: filter === f ? '#EFF6FF' : '#FFF', color: filter === f ? '#0369A1' : '#64748B', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
              {f === 'ALL' ? '📋 All' : sc?.label || f}
            </button>
          );
        })}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748B' }}>⏳ Loading...</div>}

      {!loading && listings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px', background: '#FFF', borderRadius: 20, border: '1.5px solid #E2E8F0' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>📭</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#0C1A2E', marginBottom: 8 }}>No requests yet</h2>
          <p style={{ color: '#64748B', fontSize: 14, marginBottom: 20 }}>Accept food donations from the Browse page!</p>
          <button onClick={() => navigate('/receiver/browse')} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#FFF', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
            🔍 Browse Food
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {listings.map(listing => {
          const sc = STATUS_CFG[listing.status];
          const photo = listing.photos.find(p => p.is_primary) || listing.photos[0];
          const step = sc?.step ?? 0;
          const canMark = listing.status === 'SELF_PICKUP';
          const isMarking = marking === listing.id;

          return (
            <div key={listing.id} style={{ background: '#FFF', borderRadius: 18, border: `1.5px solid ${sc?.border || '#E2E8F0'}`, boxShadow: '0 2px 10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', gap: 0 }}>
                {/* Photo */}
                <div style={{ width: 140, flexShrink: 0, background: '#F0F9FF', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {photo ? <img src={`http://localhost:8000/${photo.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 40 }}>🍱</span>}
                </div>

                {/* Content */}
                <div style={{ flex: 1, padding: '18px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <h3 style={{ fontWeight: 800, fontSize: 16, color: '#0C1A2E', margin: '0 0 4px' }}>{listing.food_name}</h3>
                      <div style={{ display: 'flex', gap: 10, fontSize: 12, color: '#475569', flexWrap: 'wrap' }}>
                        <span>{listing.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}</span>
                        <span>🍽️ {listing.quantity} {listing.unit} · ~{listing.meals_count} meals</span>
                        <span>📍 {listing.city || listing.pickup_address}</span>
                      </div>
                    </div>
                    {sc && <span style={{ fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 50, padding: '3px 12px', whiteSpace: 'nowrap', marginLeft: 12 }}>{sc.label}</span>}
                  </div>

                  <div style={{ fontSize: 12, color: '#64748B', marginBottom: 12 }}>
                    🏢 {listing.donor?.organization_name || listing.donor?.full_name} · 📞 {listing.donor?.phone_number}
                    {listing.accepted_at && <span style={{ marginLeft: 12 }}>✅ Accepted: {fmt(listing.accepted_at)}</span>}
                  </div>

                  {/* Progress track — only for volunteer flow */}
                  {['VOLUNTEER_REQUESTED','VOLUNTEER_ASSIGNED','PICKUP_IN_PROGRESS','DELIVERED','COMPLETED'].includes(listing.status) && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                        {STEPS.map((s, i) => (
                          <React.Fragment key={s}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                              <div style={{ width: 28, height: 28, borderRadius: '50%', background: i < step ? 'linear-gradient(135deg,#0EA5E9,#06B6D4)' : i === step - 1 ? '#0EA5E9' : '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>
                                {i < step ? '✓' : i === step - 1 ? '●' : '○'}
                              </div>
                              <div style={{ fontSize: 9, color: i < step ? '#0369A1' : '#94A3B8', fontWeight: 600, textAlign: 'center', maxWidth: 60 }}>{s}</div>
                            </div>
                            {i < STEPS.length - 1 && (
                              <div style={{ flex: 1, height: 2, background: i < step - 1 ? '#0EA5E9' : '#E2E8F0', margin: '0 0 18px' }} />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8 }}>
                    {canMark && (
                      <button disabled={isMarking} onClick={() => markReceived(listing.id, listing.food_name)}
                        style={{ padding: '9px 18px', borderRadius: 10, border: 'none', background: isMarking ? '#E2E8F0' : 'linear-gradient(135deg,#10B981,#34D399)', color: isMarking ? '#94A3B8' : '#FFF', fontWeight: 700, fontSize: 13, cursor: isMarking ? 'not-allowed' : 'pointer' }}>
                        {isMarking ? '⏳...' : '✅ Mark as Received'}
                      </button>
                    )}
                    {(listing.status === 'DELIVERED' || listing.status === 'COMPLETED') && (
                      <div style={{ padding: '9px 18px', borderRadius: 10, background: '#F0FDF4', border: '1.5px solid #A7F3D0', color: '#15803D', fontWeight: 700, fontSize: 13 }}>
                        🎉 Successfully Received!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyRequestsPage;
