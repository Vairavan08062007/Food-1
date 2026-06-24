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

const ROLES = ['ALL', 'DONOR', 'RECEIVER', 'VOLUNTEER'];
const STATUSES = ['ALL', 'ACTIVE', 'PENDING', 'REJECTED', 'SUSPENDED'];

const STATUS_BADGE: Record<string, { bg: string; color: string; icon: string }> = {
  ACTIVE:    { bg: '#F0FDF4', color: '#059669', icon: '✅' },
  PENDING:   { bg: '#FFFBEB', color: '#D97706', icon: '⏳' },
  REJECTED:  { bg: '#FEF2F2', color: '#DC2626', icon: '❌' },
  SUSPENDED: { bg: '#F5F3FF', color: '#7C3AED', icon: '🚫' },
};

const ROLE_ICON: Record<string, string> = {
  DONOR: '🍱', RECEIVER: '🏛️', VOLUNTEER: '🚴',
};

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return 'Just now';
};

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('ALL');
  const [status, setStatus] = useState('ALL');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (role !== 'ALL') params.role = role;
      if (status !== 'ALL') params.status = status;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch {
      showToast('Failed to load users.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, role, status]);

  useEffect(() => { load(); }, [load]);

  const handleAction = async (id: string, name: string, action: 'approve' | 'reject' | 'suspend' | 'reactivate') => {
    if (action === 'reject' || action === 'suspend') {
      if (!window.confirm(`${action === 'reject' ? 'Reject' : 'Suspend'} ${name}?`)) return;
    }
    setActionLoading(id);
    try {
      await api.post(`/admin/users/${id}/${action}`);
      const msgs = {
        approve: `✅ ${name} approved!`,
        reject: `❌ ${name} rejected.`,
        suspend: `🚫 ${name} suspended.`,
        reactivate: `✅ ${name} reactivated!`,
      };
      showToast(msgs[action]);
      load();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(detail || 'Action failed.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const sCfg = (s: string) => STATUS_BADGE[s] || STATUS_BADGE.PENDING;

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 24, right: 24, zIndex: 9999,
          background: toast.type === 'success' ? '#1C1917' : '#FEF2F2',
          color: toast.type === 'success' ? '#FFFFFF' : '#DC2626',
          padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14,
          boxShadow: '0 8px 32px rgba(0,0,0,0.22)',
          border: toast.type === 'error' ? '1px solid #FECACA' : 'none',
        }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#1C1917', margin: '0 0 6px' }}>All Users</h1>
        <p style={{ color: '#78716C', fontSize: 14, margin: 0 }}>Search, filter, and manage all registered users.</p>
      </div>

      {/* Filters */}
      <div style={{ background: '#FFFFFF', borderRadius: 16, padding: '20px 24px', border: '1.5px solid #F3F4F6', marginBottom: 20, display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text" placeholder="🔍 Search by name or email..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200, padding: '11px 16px', borderRadius: 10, border: '1.5px solid #E5E7EB', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }}
          onFocus={e => { e.target.style.borderColor = '#F59E0B'; e.target.style.boxShadow = '0 0 0 3px rgba(245,159,11,0.1)'; }}
          onBlur={e => { e.target.style.borderColor = '#E5E7EB'; e.target.style.boxShadow = 'none'; }}
        />
        <select value={role} onChange={e => setRole(e.target.value)}
          style={{ padding: '11px 16px', borderRadius: 10, border: '1.5px solid #E5E7EB', fontSize: 14, background: '#FFF', cursor: 'pointer', fontFamily: 'Inter, sans-serif', outline: 'none' }}>
          {ROLES.map(r => <option key={r} value={r}>{r === 'ALL' ? '👥 All Roles' : `${ROLE_ICON[r] || ''} ${r}`}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}
          style={{ padding: '11px 16px', borderRadius: 10, border: '1.5px solid #E5E7EB', fontSize: 14, background: '#FFF', cursor: 'pointer', fontFamily: 'Inter, sans-serif', outline: 'none' }}>
          {STATUSES.map(s => <option key={s} value={s}>{s === 'ALL' ? '📋 All Status' : `${STATUS_BADGE[s]?.icon || ''} ${s}`}</option>)}
        </select>
        <div style={{ fontSize: 13, color: '#78716C', fontWeight: 600, whiteSpace: 'nowrap' }}>
          {total} result{total !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#FFFFFF', borderRadius: 18, border: '1.5px solid #F3F4F6', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
        {/* Table header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 160px', gap: 0, background: '#F9FAFB', borderBottom: '1.5px solid #E5E7EB', padding: '14px 24px' }}>
          {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
            <div key={h} style={{ fontSize: 12, fontWeight: 700, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</div>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#78716C' }}>⏳ Loading...</div>
        )}

        {!loading && users.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#78716C' }}>No users found for the selected filters.</div>
        )}

        {!loading && users.map((user, i) => {
          const sc = sCfg(user.status);
          const isActioning = actionLoading === user.id;
          return (
            <div key={user.id} style={{
              display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr 160px',
              gap: 0, padding: '16px 24px', alignItems: 'center',
              borderBottom: i < users.length - 1 ? '1px solid #F3F4F6' : 'none',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = '#F9FAFB')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{ fontWeight: 700, fontSize: 14, color: '#1C1917' }}>{user.full_name}</div>
              <div style={{ fontSize: 13, color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 12 }}>{user.email}</div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, background: ROLE_ICON[user.role] ? '#F9FAFB' : '#F3F4F6', color: '#374151', borderRadius: 50, padding: '3px 10px', border: '1px solid #E5E7EB' }}>
                  {ROLE_ICON[user.role] || '👤'} {user.role}
                </span>
              </div>
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, background: sc.bg, color: sc.color, borderRadius: 50, padding: '3px 10px', border: `1px solid ${sc.color}33` }}>
                  {sc.icon} {user.status}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#9CA3AF' }}>{timeAgo(user.created_at)}</div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 6 }}>
                {user.status === 'PENDING' && (
                  <>
                    <button disabled={isActioning} onClick={() => handleAction(user.id, user.full_name, 'approve')}
                      style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#10B981', color: '#FFF', fontWeight: 700, fontSize: 12, cursor: 'pointer', opacity: isActioning ? 0.6 : 1 }}>
                      ✅
                    </button>
                    <button disabled={isActioning} onClick={() => handleAction(user.id, user.full_name, 'reject')}
                      style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#EF4444', color: '#FFF', fontWeight: 700, fontSize: 12, cursor: 'pointer', opacity: isActioning ? 0.6 : 1 }}>
                      ❌
                    </button>
                  </>
                )}
                {user.status === 'ACTIVE' && (
                  <button disabled={isActioning} onClick={() => handleAction(user.id, user.full_name, 'suspend')}
                    style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#7C3AED', color: '#FFF', fontWeight: 700, fontSize: 12, cursor: 'pointer', opacity: isActioning ? 0.6 : 1 }}>
                    🚫 Suspend
                  </button>
                )}
                {(user.status === 'SUSPENDED' || user.status === 'REJECTED') && (
                  <button disabled={isActioning} onClick={() => handleAction(user.id, user.full_name, 'reactivate')}
                    style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#10B981', color: '#FFF', fontWeight: 700, fontSize: 12, cursor: 'pointer', opacity: isActioning ? 0.6 : 1 }}>
                    ♻️ Activate
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminUsersPage;
