import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { authAPI } from '../../services/api';

interface Stats {
  total_posted: number;
  active_count: number;
  delivered_count: number;
  expired_count: number;
  total_meals_donated: number;
}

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
  POSTED:               { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', label: '🟡 Posted' },
  ACCEPTED:             { color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', label: '🔵 Accepted' },
  SELF_PICKUP:          { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', label: '🚗 Self Pickup' },
  VOLUNTEER_REQUESTED:  { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', label: '🙏 Volunteer Requested' },
  VOLUNTEER_ASSIGNED:   { color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD', label: '🚴 Volunteer Assigned' },
  PICKUP_IN_PROGRESS:   { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA', label: '🚚 Pickup in Progress' },
  DELIVERED:            { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '✅ Delivered' },
  COMPLETED:            { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '🎉 Completed' },
  EXPIRED:              { color: '#9CA3AF', bg: '#F9FAFB', border: '#E5E7EB', label: '⏰ Expired' },
  CANCELLED:            { color: '#EF4444', bg: '#FEF2F2', border: '#FECACA', label: '❌ Cancelled' },
};

const timeLeft = (deadline: string) => {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
};

const DonorDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const user = authAPI.getCurrentUser();
  const [stats, setStats] = useState<Stats | null>(null);
  const [active, setActive] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, lRes] = await Promise.all([
          api.get('/donor/stats'),
          api.get('/donor/listings?limit=6'),
        ]);
        setStats(sRes.data);
        setActive(lRes.data.listings.filter((l: Listing) =>
          ['POSTED', 'ACCEPTED', 'SELF_PICKUP', 'VOLUNTEER_REQUESTED', 'VOLUNTEER_ASSIGNED', 'PICKUP_IN_PROGRESS'].includes(l.status)
        ));
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleCancel = async (id: string) => {
    if (!window.confirm('Cancel this donation?')) return;
    try {
      await api.post(`/donor/listings/${id}/cancel`);
      setActive(prev => prev.filter(l => l.id !== id));
      const sRes = await api.get('/donor/stats');
      setStats(sRes.data);
    } catch { alert('Could not cancel. Please try again.'); }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'Donor';

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>

      {/* Welcome header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#1C1917', margin: '0 0 6px' }}>
            Welcome back, {firstName}! 🍱
          </h1>
          <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>Here's what's happening with your food donations today.</p>
        </div>
        <Link to="/donor/post" style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '14px 24px', borderRadius: 14, textDecoration: 'none',
          background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917',
          fontWeight: 800, fontSize: 15, boxShadow: '0 4px 16px rgba(245,159,11,0.35)',
          transition: 'transform 0.2s',
        }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          ➕ Post Food Donation
        </Link>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#78716C' }}>⏳ Loading...</div>}

      {stats && (
        <>
          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 32 }}>
            {[
              { icon: '📋', label: 'Total Posted', value: stats.total_posted, color: '#6366F1', bg: '#EEF2FF', border: '#C7D2FE' },
              { icon: '🔴', label: 'Active Now',   value: stats.active_count,    color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
              { icon: '✅', label: 'Delivered',    value: stats.delivered_count, color: '#10B981', bg: '#F0FDF4', border: '#A7F3D0' },
              { icon: '⏰', label: 'Expired',      value: stats.expired_count,   color: '#9CA3AF', bg: '#F9FAFB', border: '#E5E7EB' },
              { icon: '🍽️', label: 'Meals Saved',  value: stats.total_meals_donated, color: '#EC4899', bg: '#FDF2F8', border: '#F9A8D4' },
            ].map(s => (
              <div key={s.label} style={{ background: '#FFF', borderRadius: 18, padding: '20px 22px', border: `1.5px solid ${s.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'transform 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 26, color: '#1C1917', marginBottom: 2 }}>{s.value.toLocaleString()}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#78716C' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Meals impact banner */}
          {stats.total_meals_donated > 0 && (
            <div style={{ background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', border: '2px solid #F59E0B', borderRadius: 18, padding: '20px 28px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 40 }}>🎉</span>
              <div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#92400E' }}>
                  You've helped save {stats.total_meals_donated.toLocaleString()} meals!
                </div>
                <div style={{ fontSize: 13, color: '#B45309', marginTop: 2 }}>
                  Thank you for your generosity. Every meal counts. 🙏
                </div>
              </div>
            </div>
          )}

          {/* Active donations */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#1C1917', margin: 0 }}>
                Active Donations
              </h2>
              <Link to="/donor/donations" style={{ fontSize: 13, color: '#F59E0B', fontWeight: 700, textDecoration: 'none' }}>View All →</Link>
            </div>

            {active.length === 0 && (
              <div style={{ background: '#FFF', borderRadius: 18, padding: '40px', textAlign: 'center', border: '1.5px solid #F3F4F6' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🍱</div>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#1C1917', marginBottom: 8 }}>No active donations</h3>
                <p style={{ color: '#78716C', fontSize: 14, marginBottom: 20 }}>Post your first food donation and help someone today!</p>
                <Link to="/donor/post" style={{ padding: '12px 24px', borderRadius: 12, background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
                  ➕ Post Food Now
                </Link>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
              {active.map(listing => {
                const sc = STATUS_CFG[listing.status] || STATUS_CFG.POSTED;
                const primaryPhoto = listing.photos.find(p => p.is_primary) || listing.photos[0];
                const deadline = timeLeft(listing.pickup_deadline);
                const isUrgent = new Date(listing.pickup_deadline).getTime() - Date.now() < 3600000;
                return (
                  <div key={listing.id} style={{ background: '#FFF', borderRadius: 18, overflow: 'hidden', border: `1.5px solid ${isUrgent ? '#FED7AA' : '#F3F4F6'}`, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', transition: 'transform 0.2s' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                  >
                    {/* Photo */}
                    <div style={{ height: 140, background: primaryPhoto ? 'none' : '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                      {primaryPhoto
                        ? <img src={`http://localhost:8000/${primaryPhoto.photo_path}`} alt={listing.food_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <span style={{ fontSize: 48 }}>🍱</span>
                      }
                      {/* Veg badge */}
                      <div style={{ position: 'absolute', top: 10, left: 10, background: listing.is_vegetarian ? '#F0FDF4' : '#FFF7ED', border: `1px solid ${listing.is_vegetarian ? '#A7F3D0' : '#FED7AA'}`, borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: listing.is_vegetarian ? '#059669' : '#EA580C' }}>
                        {listing.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}
                      </div>
                      {/* Urgent badge */}
                      {isUrgent && (
                        <div style={{ position: 'absolute', top: 10, right: 10, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: '#DC2626' }}>
                          ⚠️ Urgent
                        </div>
                      )}
                    </div>
                    {/* Content */}
                    <div style={{ padding: '16px 18px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <h3 style={{ fontWeight: 800, fontSize: 16, color: '#1C1917', margin: 0 }}>{listing.food_name}</h3>
                        <span style={{ fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 50, padding: '2px 10px', whiteSpace: 'nowrap', marginLeft: 8 }}>
                          {sc.label}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 4 }}>
                        🍽️ {listing.quantity} {listing.unit} · ~{listing.meals_count} meals
                      </div>
                      <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 4 }}>
                        📍 {listing.city || listing.pickup_address}
                      </div>
                      <div style={{ fontSize: 13, color: isUrgent ? '#DC2626' : '#6B7280', fontWeight: isUrgent ? 700 : 400, marginBottom: 12 }}>
                        ⏰ {deadline}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => navigate(`/donor/donations/${listing.id}`)}
                          style={{ flex: 1, padding: '9px', borderRadius: 10, border: '1.5px solid #E5E7EB', background: '#FFF', color: '#374151', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                          View Details
                        </button>
                        {listing.status === 'POSTED' && (
                          <button onClick={() => handleCancel(listing.id)}
                            style={{ padding: '9px 14px', borderRadius: 10, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DonorDashboardPage;
