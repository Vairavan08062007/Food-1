import React, { useEffect, useState } from 'react';
import api from '../../services/api';

interface Stats {
  total_users: number;
  total_donors: number;
  total_receivers: number;
  total_volunteers: number;
  pending_approvals: number;
  active_users: number;
  rejected_users: number;
  suspended_users: number;
}

const StatCard: React.FC<{
  icon: string; label: string; value: number;
  color: string; bg: string; border: string; pulse?: boolean;
}> = ({ icon, label, value, color, bg, border, pulse }) => (
  <div style={{
    background: '#FFFFFF', borderRadius: 20, padding: '24px 28px',
    border: `1.5px solid ${border}`, boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
    position: 'relative', overflow: 'hidden', transition: 'transform 0.2s',
  }}
    onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
    onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
  >
    {pulse && (
      <div style={{ position: 'absolute', top: 14, right: 14, width: 10, height: 10, borderRadius: '50%', background: color, boxShadow: `0 0 0 4px ${color}44`, animation: 'pulse 2s infinite' }} />
    )}
    <div style={{ width: 52, height: 52, borderRadius: 14, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 14 }}>{icon}</div>
    <div style={{ fontSize: 34, fontWeight: 800, color: '#1C1917', fontFamily: 'Outfit, sans-serif', marginBottom: 4 }}>{value.toLocaleString()}</div>
    <div style={{ fontSize: 13, fontWeight: 600, color: '#78716C' }}>{label}</div>
  </div>
);

const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/stats');
      setStats(res.data);
    } catch {
      setError('Failed to load dashboard stats.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStats(); }, []);

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 36 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#1C1917', margin: '0 0 6px' }}>
            Admin Dashboard
          </h1>
          <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>{dateStr} &nbsp;·&nbsp; {timeStr}</p>
        </div>
        <button onClick={loadStats} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 18px', borderRadius: 12, border: '1.5px solid #E5E7EB',
          background: '#FFFFFF', color: '#374151', fontWeight: 600, fontSize: 13, cursor: 'pointer',
        }}>
          🔄 Refresh
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#78716C', fontSize: 15 }}>
          ⏳ Loading dashboard stats...
        </div>
      )}

      {error && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 14, padding: '16px 20px', color: '#DC2626', marginBottom: 28 }}>
          ⚠️ {error}
        </div>
      )}

      {stats && (
        <>
          {/* Pending alert banner */}
          {stats.pending_approvals > 0 && (
            <div style={{
              background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)',
              border: '2px solid #F59E0B', borderRadius: 16, padding: '16px 24px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 28,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 24 }}>🔔</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: '#92400E' }}>
                    {stats.pending_approvals} user{stats.pending_approvals > 1 ? 's' : ''} waiting for approval
                  </div>
                  <div style={{ fontSize: 13, color: '#B45309' }}>
                    Review and approve pending registrations to activate accounts.
                  </div>
                </div>
              </div>
              <a href="/admin/approvals" style={{
                padding: '10px 20px', borderRadius: 10, background: 'linear-gradient(135deg,#F59E0B,#FF9500)',
                color: '#1C1917', fontWeight: 700, fontSize: 13, textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(245,159,11,0.35)',
              }}>
                Review Now →
              </a>
            </div>
          )}

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 28 }}>
            <StatCard icon="👥" label="Total Users" value={stats.total_users} color="#6366F1" bg="#EEF2FF" border="#C7D2FE" />
            <StatCard icon="⏳" label="Pending Approvals" value={stats.pending_approvals} color="#F59E0B" bg="#FFFBEB" border="#FDE68A" pulse={stats.pending_approvals > 0} />
            <StatCard icon="✅" label="Active Users" value={stats.active_users} color="#10B981" bg="#F0FDF4" border="#A7F3D0" />
            <StatCard icon="❌" label="Rejected" value={stats.rejected_users} color="#EF4444" bg="#FEF2F2" border="#FECACA" />
          </div>

          {/* Role breakdown */}
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', marginBottom: 28 }}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#1C1917', margin: '0 0 20px' }}>
              Users by Role
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { icon: '🍱', label: 'Donors', value: stats.total_donors, color: '#D97706', bg: '#FFFBEB', bar: '#F59E0B' },
                { icon: '🏛️', label: 'Receivers', value: stats.total_receivers, color: '#059669', bg: '#F0FDF4', bar: '#10B981' },
                { icon: '🚴', label: 'Volunteers', value: stats.total_volunteers, color: '#7C3AED', bg: '#F5F3FF', bar: '#8B5CF6' },
              ].map(r => {
                const pct = stats.total_users > 0 ? Math.round((r.value / stats.total_users) * 100) : 0;
                return (
                  <div key={r.label} style={{ background: r.bg, borderRadius: 14, padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 22 }}>{r.icon}</span>
                        <span style={{ fontWeight: 700, fontSize: 14, color: r.color }}>{r.label}</span>
                      </div>
                      <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#1C1917' }}>{r.value}</span>
                    </div>
                    <div style={{ height: 6, background: '#E5E7EB', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: r.bar, borderRadius: 99, transition: 'width 0.8s ease' }} />
                    </div>
                    <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>{pct}% of total users</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick actions */}
          <div style={{ background: '#FFFFFF', borderRadius: 20, padding: '28px', border: '1.5px solid #F3F4F6', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
            <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#1C1917', margin: '0 0 20px' }}>
              Quick Actions
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
              {[
                { href: '/admin/approvals', icon: '✅', label: 'Review Approvals', desc: `${stats.pending_approvals} pending`, color: '#F59E0B', bg: '#FFFBEB' },
                { href: '/admin/users', icon: '👥', label: 'Manage Users', desc: `${stats.total_users} total`, color: '#6366F1', bg: '#EEF2FF' },
                { href: '/admin/users?status=SUSPENDED', icon: '🚫', label: 'Suspended Users', desc: `${stats.suspended_users} suspended`, color: '#EF4444', bg: '#FEF2F2' },
              ].map(a => (
                <a key={a.href} href={a.href} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px',
                  background: a.bg, borderRadius: 14, textDecoration: 'none',
                  border: `1px solid ${a.color}22`, transition: 'transform 0.18s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
                >
                  <span style={{ fontSize: 28 }}>{a.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#1C1917' }}>{a.label}</div>
                    <div style={{ fontSize: 12, color: a.color, fontWeight: 600 }}>{a.desc}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
