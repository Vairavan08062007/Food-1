import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { authAPI } from '../../services/api';

interface Stats { total_accepted: number; active_count: number; received_count: number; total_meals_received: number; }
interface Listing {
  id: string; food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: number; unit: string; meals_count: number; pickup_deadline: string;
  pickup_address: string; city: string | null; status: string;
  accepted_at: string | null;
  photos: { photo_path: string; is_primary: boolean }[];
  donor: { full_name: string; phone_number: string; organization_name: string | null; city: string | null } | null;
}

const STATUS_CFG: Record<string, { color: string; bg: string; border: string; label: string }> = {
  ACCEPTED:            { color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', label: '🔵 Accepted' },
  SELF_PICKUP:         { color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', label: '🚗 Self Pickup' },
  VOLUNTEER_REQUESTED: { color: '#D97706', bg: '#FFFBEB', border: '#FDE68A', label: '🙏 Volunteer Requested' },
  VOLUNTEER_ASSIGNED:  { color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD', label: '🚴 Volunteer Assigned' },
  PICKUP_IN_PROGRESS:  { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA', label: '🚚 In Transit' },
  DELIVERED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '✅ Delivered' },
  COMPLETED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '🎉 Completed' },
};


const ReceiverDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const user = authAPI.getCurrentUser();
  const [stats, setStats] = useState<Stats | null>(null);
  const [active, setActive] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/receiver/stats'), api.get('/receiver/requests?limit=6')])
      .then(([s, r]) => {
        setStats(s.data);
        setActive(r.data.listings.filter((l: Listing) =>
          ['SELF_PICKUP','VOLUNTEER_REQUESTED','VOLUNTEER_ASSIGNED','PICKUP_IN_PROGRESS'].includes(l.status)
        ));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.full_name?.split(' ')[0] || 'Receiver';

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#0C1A2E', margin: '0 0 6px' }}>
            Welcome, {firstName}! 🏠
          </h1>
          <p style={{ color: '#64748B', fontSize: 14, margin: 0 }}>Find and accept food donations for your organization.</p>
        </div>
        <Link to="/receiver/browse" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 24px', borderRadius: 14, textDecoration: 'none', background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#FFF', fontWeight: 800, fontSize: 15, boxShadow: '0 4px 16px rgba(14,165,233,0.35)', transition: 'transform 0.2s' }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
          🔍 Browse Food
        </Link>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748B' }}>⏳ Loading...</div>}

      {stats && (
        <>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            {[
              { icon: '📦', label: 'Total Accepted', value: stats.total_accepted, bg: '#EFF6FF', border: '#BFDBFE', color: '#1D4ED8' },
              { icon: '🔄', label: 'Active Now',     value: stats.active_count,   bg: '#FFF7ED', border: '#FED7AA', color: '#C2410C' },
              { icon: '✅', label: 'Received',       value: stats.received_count, bg: '#F0FDF4', border: '#A7F3D0', color: '#15803D' },
              { icon: '🍽️', label: 'Meals Received', value: stats.total_meals_received, bg: '#F0F9FF', border: '#BAE6FD', color: '#0369A1' },
            ].map(s => (
              <div key={s.label} style={{ background: '#FFF', borderRadius: 18, padding: '22px', border: `1.5px solid ${s.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'transform 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#0C1A2E', marginBottom: 2 }}>{s.value.toLocaleString()}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Meals impact banner */}
          {stats.total_meals_received > 0 && (
            <div style={{ background: 'linear-gradient(135deg,#F0F9FF,#E0F2FE)', border: '2px solid #0EA5E9', borderRadius: 18, padding: '20px 28px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 40 }}>🎉</span>
              <div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#0C4A6E' }}>
                  Your organization has received {stats.total_meals_received.toLocaleString()} meals!
                </div>
                <div style={{ fontSize: 13, color: '#0369A1', marginTop: 2 }}>Giving food security to those who need it most. 🙏</div>
              </div>
            </div>
          )}

          {/* Active requests */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#0C1A2E', margin: 0 }}>Active Requests</h2>
              <Link to="/receiver/requests" style={{ fontSize: 13, color: '#0EA5E9', fontWeight: 700, textDecoration: 'none' }}>View All →</Link>
            </div>

            {active.length === 0 && (
              <div style={{ background: '#FFF', borderRadius: 18, padding: '50px', textAlign: 'center', border: '1.5px solid #E2E8F0' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#0C1A2E', marginBottom: 8 }}>No active requests</h3>
                <p style={{ color: '#64748B', fontSize: 14, marginBottom: 20 }}>Browse available food donations and accept one for your organization!</p>
                <Link to="/receiver/browse" style={{ padding: '12px 24px', borderRadius: 12, background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', color: '#FFF', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
                  🔍 Browse Food Now
                </Link>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
              {active.map(listing => {
                const sc = STATUS_CFG[listing.status] || STATUS_CFG.ACCEPTED;
                const photo = listing.photos.find(p => p.is_primary) || listing.photos[0];
                return (
                  <div key={listing.id} style={{ background: '#FFF', borderRadius: 18, overflow: 'hidden', border: '1.5px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', transition: 'transform 0.2s' }}
                    onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                    onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                    <div style={{ height: 120, background: '#F0F9FF', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                      {photo ? <img src={`http://localhost:8000/${photo.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 40 }}>🍱</span>}
                      <div style={{ position: 'absolute', top: 8, right: 8, background: listing.is_vegetarian ? '#F0FDF4' : '#FFF7ED', border: `1px solid ${listing.is_vegetarian ? '#A7F3D0' : '#FED7AA'}`, borderRadius: 50, padding: '2px 8px', fontSize: 10, fontWeight: 700, color: listing.is_vegetarian ? '#15803D' : '#C2410C' }}>
                        {listing.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}
                      </div>
                    </div>
                    <div style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                        <h3 style={{ fontWeight: 800, fontSize: 15, color: '#0C1A2E', margin: 0 }}>{listing.food_name}</h3>
                        <span style={{ fontSize: 10, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 50, padding: '2px 8px', marginLeft: 6, whiteSpace: 'nowrap' }}>{sc.label}</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#475569', marginBottom: 2 }}>🍽️ {listing.quantity} {listing.unit} · ~{listing.meals_count} meals</div>
                      <div style={{ fontSize: 12, color: '#475569', marginBottom: 2 }}>📍 {listing.city || listing.pickup_address}</div>
                      <div style={{ fontSize: 12, color: '#64748B', marginBottom: 10 }}>🏢 {listing.donor?.organization_name || listing.donor?.full_name || 'Donor'}</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => navigate(`/receiver/requests/${listing.id}`)}
                          style={{ flex: 1, padding: '8px', borderRadius: 9, border: '1.5px solid #E2E8F0', background: '#FFF', color: '#374151', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>
                          View Details
                        </button>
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

export default ReceiverDashboardPage;
