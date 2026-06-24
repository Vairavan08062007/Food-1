import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Listing {
  id: string;
  food_name: string;
  food_category: string;
  is_vegetarian: boolean;
  quantity: number;
  unit: string;
  meals_count: number;
  pickup_deadline: string;
  pickup_address: string;
  city: string | null;
  status: string;
  created_at: string;
  photos: { photo_path: string; is_primary: boolean }[];
}

const STATUS_CFG: Record<string, { color: string; bg: string; border: string; label: string }> = {
  POSTED:               { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A',  label: '🟡 Posted' },
  ACCEPTED:             { color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE',  label: '🔵 Accepted' },
  SELF_PICKUP:          { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE',  label: '🚗 Self Pickup' },
  VOLUNTEER_REQUESTED:  { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE',  label: '🙏 Volunteer Requested' },
  VOLUNTEER_ASSIGNED:   { color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD',  label: '🚴 Volunteer Assigned' },
  PICKUP_IN_PROGRESS:   { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA',  label: '🚚 In Transit' },
  DELIVERED:            { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0',  label: '✅ Delivered' },
  COMPLETED:            { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0',  label: '🎉 Completed' },
  EXPIRED:              { color: '#9CA3AF', bg: '#F9FAFB', border: '#E5E7EB',  label: '⏰ Expired' },
  CANCELLED:            { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA',  label: '❌ Cancelled' },
};

const FILTERS = ['ALL', 'POSTED', 'ACCEPTED', 'DELIVERED', 'EXPIRED', 'CANCELLED'];

const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const MyDonationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('ALL');
  const [cancelLoading, setCancelLoading] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'ALL') params.status = filter;
      const res = await api.get('/donor/listings', { params });
      setListings(res.data.listings);
      setTotal(res.data.total);
    } catch { showToast('Failed to load donations.'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleCancel = async (id: string, name: string) => {
    if (!window.confirm(`Cancel donation: "${name}"?`)) return;
    setCancelLoading(id);
    try {
      await api.post(`/donor/listings/${id}/cancel`);
      showToast(`✅ "${name}" cancelled.`);
      load();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(detail || 'Could not cancel.');
    } finally { setCancelLoading(null); }
  };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, background: '#1C1917', color: '#FFF', padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 6px' }}>My Donations</h1>
          <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>{total} donation{total !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => navigate('/donor/post')}
          style={{ padding: '12px 22px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(245,159,11,0.3)' }}>
          ➕ Post New
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: '8px 18px', borderRadius: 50, border: `2px solid ${filter === f ? '#F59E0B' : '#E5E7EB'}`, background: filter === f ? '#FEF3C7' : '#FFF', color: filter === f ? '#92400E' : '#6B7280', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s' }}>
            {f === 'ALL' ? '📋 All' : (STATUS_CFG[f]?.label || f)}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#78716C' }}>⏳ Loading...</div>}

      {!loading && listings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0', background: '#FFF', borderRadius: 20, border: '1.5px solid #F3F4F6' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🍱</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#1C1917', marginBottom: 8 }}>No donations yet</h2>
          <p style={{ color: '#78716C', fontSize: 14, marginBottom: 20 }}>
            {filter === 'ALL' ? 'Post your first food donation to get started!' : `No ${filter.toLowerCase()} donations found.`}
          </p>
          <button onClick={() => navigate('/donor/post')}
            style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
            ➕ Post Food Now
          </button>
        </div>
      )}

      {/* Listings table */}
      {!loading && listings.length > 0 && (
        <div style={{ background: '#FFF', borderRadius: 18, border: '1.5px solid #F3F4F6', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 2fr 1fr 1fr 1fr 1fr 140px', padding: '14px 20px', background: '#F9FAFB', borderBottom: '1.5px solid #E5E7EB', gap: 8 }}>
            {['Photo', 'Food', 'Quantity', 'Meals', 'Deadline', 'Status', 'Actions'].map(h => (
              <div key={h} style={{ fontSize: 11, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</div>
            ))}
          </div>

          {listings.map((l, i) => {
            const sc = STATUS_CFG[l.status] || STATUS_CFG.POSTED;
            const primary = l.photos.find(p => p.is_primary) || l.photos[0];
            const isCancelling = cancelLoading === l.id;
            return (
              <div key={l.id} style={{ display: 'grid', gridTemplateColumns: '80px 2fr 1fr 1fr 1fr 1fr 140px', padding: '14px 20px', alignItems: 'center', gap: 8, borderBottom: i < listings.length - 1 ? '1px solid #F3F4F6' : 'none', transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#F9FAFB')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {/* Photo */}
                <div style={{ width: 60, height: 60, borderRadius: 10, overflow: 'hidden', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {primary
                    ? <img src={`http://localhost:8000/${primary.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ fontSize: 24 }}>🍱</span>
                  }
                </div>
                {/* Food */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#1C1917', marginBottom: 2 }}>{l.food_name}</div>
                  <div style={{ fontSize: 11, color: l.is_vegetarian ? '#059669' : '#EA580C', fontWeight: 600 }}>
                    {l.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'} · {l.food_category}
                  </div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>📍 {l.city || l.pickup_address}</div>
                </div>
                <div style={{ fontSize: 14, color: '#374151', fontWeight: 600 }}>{l.quantity} {l.unit}</div>
                <div style={{ fontSize: 14, color: '#374151' }}>~{l.meals_count}</div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>{fmt(l.pickup_deadline)}</div>
                {/* Status */}
                <span style={{ fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 50, padding: '3px 10px', whiteSpace: 'nowrap' }}>
                  {sc.label}
                </span>
                {/* Actions */}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => navigate(`/donor/donations/${l.id}`)}
                    style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #E5E7EB', background: '#FFF', color: '#374151', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                    View
                  </button>
                  {l.status === 'POSTED' && (
                    <button disabled={isCancelling} onClick={() => handleCancel(l.id, l.food_name)}
                      style={{ padding: '7px 12px', borderRadius: 8, border: 'none', background: '#FEF2F2', color: '#DC2626', fontWeight: 600, fontSize: 12, cursor: 'pointer', opacity: isCancelling ? 0.6 : 1 }}>
                      {isCancelling ? '...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyDonationsPage;
