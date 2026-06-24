import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { authAPI } from '../../services/api';

interface MonthlyImpact {
  month: string;
  donations: number;
  meals: number;
}

interface ImpactData {
  total_donations: number;
  total_meals: number;
  active_count: number;
  delivered_count: number;
  expired_count: number;
  cancelled_count: number;
  member_since: string;
  monthly_breakdown: MonthlyImpact[];
}

const MILESTONES = [
  { icon: '🌱', label: 'First Donation',   meals: 0,    unlocked_at: 1 },
  { icon: '🍽️',  label: '100 Meals Saved', meals: 100,  unlocked_at: 100 },
  { icon: '🔥',  label: '500 Meals Saved', meals: 500,  unlocked_at: 500 },
  { icon: '⭐',  label: '1,000 Meals',     meals: 1000, unlocked_at: 1000 },
  { icon: '🏆',  label: '5,000 Meals',     meals: 5000, unlocked_at: 5000 },
  { icon: '👑',  label: 'Food Hero!',      meals: 10000,unlocked_at: 10000 },
];

const DonorImpactPage: React.FC = () => {
  const [data, setData] = useState<ImpactData | null>(null);
  const [loading, setLoading] = useState(true);
  const user = authAPI.getCurrentUser();

  useEffect(() => {
    api.get('/donor/impact')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const maxMeals = data ? Math.max(...data.monthly_breakdown.map(m => m.meals), 1) : 1;
  const memberDays = data
    ? Math.floor((Date.now() - new Date(data.member_since).getTime()) / 86400000)
    : 0;

  const nextMilestone = data
    ? MILESTONES.find(m => m.meals > data.total_meals)
    : MILESTONES[0];
  const prevMilestone = data
    ? [...MILESTONES].reverse().find(m => m.meals <= data.total_meals)
    : null;
  const milestoneProgress = data && nextMilestone && prevMilestone
    ? Math.min(100, Math.round(((data.total_meals - prevMilestone.meals) / (nextMilestone.meals - prevMilestone.meals)) * 100))
    : data && !nextMilestone ? 100 : 0;

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 6px' }}>
          My Impact 🌟
        </h1>
        <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>
          Your contribution to ending food waste — every meal counts!
        </p>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#78716C' }}>⏳ Loading your impact...</div>
      )}

      {data && (
        <>
          {/* Top hero banner */}
          <div style={{
            background: 'linear-gradient(135deg, #1C1917 0%, #292524 50%, #1C1917 100%)',
            borderRadius: 24, padding: '36px 40px', marginBottom: 28, position: 'relative', overflow: 'hidden',
          }}>
            {/* Decorative circles */}
            {[
              { size: 200, top: -60, right: -60, opacity: 0.06 },
              { size: 120, bottom: -30, left: 40,  opacity: 0.04 },
            ].map((c, i) => (
              <div key={i} style={{ position: 'absolute', width: c.size, height: c.size, borderRadius: '50%', background: '#F59E0B', top: c.top, right: c.right, bottom: c.bottom, left: c.left, opacity: c.opacity }} />
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr 1px 1fr', gap: 0, position: 'relative' }}>
              {[
                { icon: '🍽️', value: data.total_meals.toLocaleString(), label: 'Total Meals Saved', color: '#F59E0B' },
                { icon: '📦', value: data.total_donations.toLocaleString(), label: 'Total Donations', color: '#34D399' },
                { icon: '📅', value: `${memberDays}`, label: 'Days as Donor', color: '#60A5FA' },
              ].map((s, i) => (
                <React.Fragment key={s.label}>
                  <div style={{ textAlign: 'center', padding: '0 32px' }}>
                    <div style={{ fontSize: 40, marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: 42, color: s.color, marginBottom: 4 }}>
                      {s.value}
                    </div>
                    <div style={{ fontSize: 13, color: '#A8A29E', fontWeight: 600 }}>{s.label}</div>
                  </div>
                  {i < 2 && <div style={{ background: 'rgba(255,255,255,0.08)', width: 1 }} />}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
            {[
              { icon: '🟡', label: 'Active Now',   value: data.active_count,    bg: '#FFFBEB', border: '#FDE68A', color: '#D97706' },
              { icon: '✅', label: 'Delivered',    value: data.delivered_count,  bg: '#F0FDF4', border: '#A7F3D0', color: '#059669' },
              { icon: '⏰', label: 'Expired',      value: data.expired_count,    bg: '#F9FAFB', border: '#E5E7EB', color: '#9CA3AF' },
              { icon: '❌', label: 'Cancelled',    value: data.cancelled_count,  bg: '#FEF2F2', border: '#FECACA', color: '#EF4444' },
            ].map(s => (
              <div key={s.label} style={{ background: '#FFF', borderRadius: 18, padding: '22px 24px', border: `1.5px solid ${s.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', marginBottom: 2 }}>{s.value}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#78716C' }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20, marginBottom: 28 }}>
            {/* Monthly Meals Chart */}
            <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#1C1917', margin: '0 0 24px' }}>
                🍽️ Meals Saved — Last 6 Months
              </h2>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 160 }}>
                {data.monthly_breakdown.map(m => {
                  const pct = maxMeals > 0 ? (m.meals / maxMeals) * 100 : 0;
                  return (
                    <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      {m.meals > 0 && (
                        <div style={{ fontSize: 10, fontWeight: 700, color: '#F59E0B' }}>{m.meals}</div>
                      )}
                      <div style={{ width: '100%', background: '#F3F4F6', borderRadius: 6, overflow: 'hidden', height: 120, display: 'flex', alignItems: 'flex-end' }}>
                        <div style={{
                          width: '100%',
                          height: `${Math.max(pct, 2)}%`,
                          background: m.meals > 0 ? 'linear-gradient(180deg,#F59E0B,#FF9500)' : '#E5E7EB',
                          borderRadius: 6,
                          transition: 'height 0.6s ease',
                        }} />
                      </div>
                      <div style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 600, textAlign: 'center' }}>
                        {m.month.split(' ')[0]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Milestone progress */}
            <div style={{ background: '#FFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#1C1917', margin: '0 0 20px' }}>
                🏆 Milestones
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {MILESTONES.map(ms => {
                  const unlocked = data.total_meals >= ms.unlocked_at || (ms.unlocked_at === 1 && data.total_donations >= 1);
                  return (
                    <div key={ms.label} style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '10px 14px', borderRadius: 12,
                      background: unlocked ? 'linear-gradient(135deg,#FFFBEB,#FEF3C7)' : '#F9FAFB',
                      border: `1.5px solid ${unlocked ? '#FDE68A' : '#E5E7EB'}`,
                      opacity: unlocked ? 1 : 0.5,
                    }}>
                      <span style={{ fontSize: 22 }}>{ms.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: unlocked ? '#92400E' : '#6B7280' }}>{ms.label}</div>
                        <div style={{ fontSize: 11, color: '#9CA3AF' }}>
                          {ms.unlocked_at <= 1 ? '1 donation' : `${ms.meals.toLocaleString()} meals`}
                        </div>
                      </div>
                      {unlocked && <span style={{ fontSize: 16 }}>✅</span>}
                      {!unlocked && <span style={{ fontSize: 12, color: '#D1D5DB' }}>🔒</span>}
                    </div>
                  );
                })}
              </div>

              {/* Next milestone progress */}
              {nextMilestone && (
                <div style={{ marginTop: 20, padding: '14px 16px', background: '#F0FDF4', borderRadius: 12, border: '1.5px solid #A7F3D0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>
                      Next: {nextMilestone.label}
                    </span>
                    <span style={{ fontSize: 12, color: '#6B7280' }}>
                      {data.total_meals}/{nextMilestone.meals} meals
                    </span>
                  </div>
                  <div style={{ height: 8, background: '#D1FAE5', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${milestoneProgress}%`, background: 'linear-gradient(90deg,#10B981,#34D399)', borderRadius: 99, transition: 'width 0.6s ease' }} />
                  </div>
                  <div style={{ fontSize: 11, color: '#059669', marginTop: 4, fontWeight: 600 }}>
                    {milestoneProgress}% there!
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Certificate section */}
          <div style={{ background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', border: '2px solid #F59E0B', borderRadius: 20, padding: '28px 36px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 48 }}>📜</span>
                <div>
                  <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#92400E', margin: '0 0 4px' }}>
                    CSR Contribution Certificate
                  </h3>
                  <p style={{ fontSize: 13, color: '#B45309', margin: 0 }}>
                    Certifying that <strong>{user?.full_name}</strong> has donated <strong>{data.total_meals.toLocaleString()} meals</strong> through FoodShare.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {data.total_donations === 0 ? (
                  <div style={{ fontSize: 13, color: '#B45309', fontWeight: 600, alignSelf: 'center' }}>
                    Post your first donation to unlock!
                  </div>
                ) : (
                  <Link to="/donor/post" style={{
                    padding: '12px 24px', borderRadius: 12,
                    background: 'linear-gradient(135deg,#F59E0B,#FF9500)', color: '#1C1917',
                    fontWeight: 800, fontSize: 14, textDecoration: 'none',
                    boxShadow: '0 4px 14px rgba(245,159,11,0.35)',
                  }}>
                    📦 Keep Donating
                  </Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DonorImpactPage;
