import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

interface User {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  status: string;
  created_at: string;
}

const ROLE_BADGE: Record<string, { bg: string; color: string; icon: string }> = {
  DONOR:     { bg: '#FFFBEB', color: '#D97706', icon: '🍱' },
  RECEIVER:  { bg: '#F0FDF4', color: '#059669', icon: '🏛️' },
  VOLUNTEER: { bg: '#F5F3FF', color: '#7C3AED', icon: '🚴' },
};

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return 'Just now';
};

const AdminApprovalsPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/approvals');
      setUsers(res.data.users);
    } catch {
      showToast('Failed to load pending approvals.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleApprove = async (id: string, name: string) => {
    setActionLoading(id + '_approve');
    try {
      await api.post(`/admin/users/${id}/approve`);
      showToast(`✅ ${name} approved successfully!`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(detail || 'Approval failed.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string, name: string) => {
    if (!window.confirm(`Reject ${name}'s registration? This cannot be undone easily.`)) return;
    setActionLoading(id + '_reject');
    try {
      await api.post(`/admin/users/${id}/reject`);
      showToast(`❌ ${name} rejected.`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(detail || 'Rejection failed.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const roleCfg = (role: string) => ROLE_BADGE[role] || { bg: '#F9FAFB', color: '#374151', icon: '👤' };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 24, right: 24, zIndex: 9999,
          background: toast.type === 'success' ? '#1C1917' : '#FEF2F2',
          color: toast.type === 'success' ? '#FFFFFF' : '#DC2626',
          padding: '14px 22px', borderRadius: 14,
          boxShadow: '0 8px 32px rgba(0,0,0,0.22)', fontSize: 14, fontWeight: 600,
          border: toast.type === 'error' ? '1px solid #FECACA' : 'none',
          animation: 'slideIn 0.3s ease',
        }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 6px' }}>
            Pending Approvals
          </h1>
          <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>
            Review and approve new user registrations.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {users.length > 0 && (
            <div style={{ background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 50, padding: '6px 16px', fontSize: 13, fontWeight: 700, color: '#92400E' }}>
              ⏳ {users.length} pending
            </div>
          )}
          <button onClick={load} style={{ padding: '10px 18px', borderRadius: 12, border: '1.5px solid #E5E7EB', background: '#FFF', color: '#374151', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Empty state */}
      {!loading && users.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0', background: '#FFFFFF', borderRadius: 20, border: '1.5px solid #F3F4F6' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 22, color: '#1C1917', marginBottom: 8 }}>All caught up!</h2>
          <p style={{ color: '#78716C', fontSize: 14 }}>No pending approvals right now. Check back later.</p>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#78716C' }}>⏳ Loading...</div>
      )}

      {/* Cards */}
      {!loading && users.map(user => {
        const cfg = roleCfg(user.role);
        const isApproving = actionLoading === user.id + '_approve';
        const isRejecting = actionLoading === user.id + '_reject';
        return (
          <div key={user.id} style={{
            background: '#FFFFFF', borderRadius: 18, padding: '24px 28px',
            border: '1.5px solid #F3F4F6', marginBottom: 14,
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'box-shadow 0.2s',
          }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)')}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              {/* Left — user info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
                {/* Avatar */}
                <div style={{ width: 52, height: 52, borderRadius: 14, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0, border: `2px solid ${cfg.color}22` }}>
                  {cfg.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#1C1917', marginBottom: 3 }}>{user.full_name}</div>
                  <div style={{ fontSize: 13, color: '#6B7280', marginBottom: 4 }}>📧 {user.email} &nbsp;·&nbsp; 📞 {user.phone_number}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}33`, borderRadius: 50, padding: '2px 10px' }}>
                      {cfg.icon} {user.role}
                    </span>
                    <span style={{ fontSize: 12, color: '#9CA3AF' }}>Registered {timeAgo(user.created_at)}</span>
                  </div>
                </div>
              </div>

              {/* Right — actions */}
              <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
                <button
                  onClick={() => handleReject(user.id, user.full_name)}
                  disabled={!!actionLoading}
                  style={{
                    padding: '10px 20px', borderRadius: 12, border: '1.5px solid #FECACA',
                    background: isRejecting ? '#FEE2E2' : '#FEF2F2',
                    color: '#DC2626', fontWeight: 700, fontSize: 14, cursor: actionLoading ? 'not-allowed' : 'pointer',
                    opacity: actionLoading && !isRejecting ? 0.5 : 1, transition: 'all 0.15s',
                  }}>
                  {isRejecting ? '⏳ Rejecting...' : '❌ Reject'}
                </button>
                <button
                  onClick={() => handleApprove(user.id, user.full_name)}
                  disabled={!!actionLoading}
                  style={{
                    padding: '10px 24px', borderRadius: 12, border: 'none',
                    background: isApproving ? '#D1FAE5' : 'linear-gradient(135deg,#10B981,#059669)',
                    color: isApproving ? '#065F46' : '#FFFFFF', fontWeight: 700, fontSize: 14,
                    cursor: actionLoading ? 'not-allowed' : 'pointer',
                    opacity: actionLoading && !isApproving ? 0.5 : 1,
                    boxShadow: isApproving ? 'none' : '0 4px 14px rgba(16,185,129,0.35)', transition: 'all 0.15s',
                  }}>
                  {isApproving ? '⏳ Approving...' : '✅ Approve'}
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AdminApprovalsPage;
