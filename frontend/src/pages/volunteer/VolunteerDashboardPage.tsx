import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { authAPI } from '../../services/api';

interface Stats { total_accepted: number; active_count: number; delivered_count: number; total_meals_delivered: number; }
interface Task {
  id: string; food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: number; unit: string; meals_count: number;
  pickup_deadline: string; pickup_address: string; city: string | null; status: string;
  assigned_at: string | null; picked_up_at: string | null;
  photos: { photo_path: string; is_primary: boolean }[];
  donor: { full_name: string; phone_number: string; organization_name: string | null } | null;
  receiver_info: { full_name: string; phone_number: string; organization_name: string | null; address: string | null; city: string | null } | null;
}

const STATUS_CFG: Record<string, { color: string; bg: string; border: string; label: string }> = {
  VOLUNTEER_ASSIGNED:  { color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD', label: '🎯 Assigned to You' },
  PICKUP_IN_PROGRESS:  { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA', label: '🚚 Picking Up' },
  DELIVERED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '✅ Delivered' },
  COMPLETED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '🎉 Completed' },
};

const VolunteerDashboardPage: React.FC = () => {
  const user = authAPI.getCurrentUser();
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeTasks, setActiveTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const loadData = async () => {
    try {
      const [s, d] = await Promise.all([api.get('/volunteer/stats'), api.get('/volunteer/deliveries?limit=10')]);
      setStats(s.data);
      setActiveTasks(d.data.tasks.filter((t: Task) =>
        ['VOLUNTEER_ASSIGNED', 'PICKUP_IN_PROGRESS'].includes(t.status)
      ));
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const doPickup = async (id: string, name: string) => {
    setActionLoading(id);
    try { await api.post(`/volunteer/tasks/${id}/pickup`); showToast(`🚴 "${name}" — picked up! Deliver now.`); loadData(); }
    catch (e: unknown) { showToast((e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error'); }
    finally { setActionLoading(null); }
  };
  const doDeliver = async (id: string, name: string) => {
    setActionLoading(id);
    try { await api.post(`/volunteer/tasks/${id}/deliver`); showToast(`✅ "${name}" delivered successfully!`); loadData(); }
    catch (e: unknown) { showToast((e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error'); }
    finally { setActionLoading(null); }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'Volunteer';

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, background: '#052E16', color: '#FFF', padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>{toast}</div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 30, color: '#052E16', margin: '0 0 6px' }}>
            Welcome, {firstName}! 🚴
          </h1>
          <p style={{ color: '#6B7280', fontSize: 14, margin: 0 }}>Pick up food donations and deliver them to those in need.</p>
        </div>
        <Link to="/volunteer/tasks"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 24px', borderRadius: 14, textDecoration: 'none', background: 'linear-gradient(135deg,#10B981,#34D399)', color: '#FFF', fontWeight: 800, fontSize: 15, boxShadow: '0 4px 16px rgba(16,185,129,0.35)' }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
          🎯 Find Tasks
        </Link>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px', color: '#6B7280' }}>⏳ Loading...</div>}

      {stats && (
        <>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
            {[
              { icon: '📦', label: 'Tasks Accepted',    value: stats.total_accepted,      bg: '#F0FDF4', border: '#A7F3D0', color: '#15803D' },
              { icon: '🔄', label: 'Active Now',        value: stats.active_count,         bg: '#FFF7ED', border: '#FED7AA', color: '#C2410C' },
              { icon: '✅', label: 'Delivered',         value: stats.delivered_count,      bg: '#EFF6FF', border: '#BFDBFE', color: '#1D4ED8' },
              { icon: '🍽️', label: 'Meals Delivered',  value: stats.total_meals_delivered, bg: '#F0FDF4', border: '#BBF7D0', color: '#15803D' },
            ].map(s => (
              <div key={s.label} style={{ background: '#FFF', borderRadius: 18, padding: '22px', border: `1.5px solid ${s.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'transform 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#052E16', marginBottom: 2 }}>{s.value.toLocaleString()}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Hero banner if delivered meals > 0 */}
          {stats.total_meals_delivered > 0 && (
            <div style={{ background: 'linear-gradient(135deg,#F0FDF4,#DCFCE7)', border: '2px solid #10B981', borderRadius: 18, padding: '20px 28px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 40 }}>🏆</span>
              <div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#052E16' }}>
                  You've delivered {stats.total_meals_delivered.toLocaleString()} meals to those in need!
                </div>
                <div style={{ fontSize: 13, color: '#059669', marginTop: 2 }}>Every delivery makes a real difference. Keep going! 💪</div>
              </div>
            </div>
          )}

          {/* Active tasks */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#052E16', margin: 0 }}>Active Tasks</h2>
              <Link to="/volunteer/deliveries" style={{ fontSize: 13, color: '#10B981', fontWeight: 700, textDecoration: 'none' }}>View All →</Link>
            </div>

            {activeTasks.length === 0 && (
              <div style={{ background: '#FFF', borderRadius: 18, padding: '50px', textAlign: 'center', border: '1.5px solid #D1FAE5' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎯</div>
                <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#052E16', marginBottom: 8 }}>No active tasks</h3>
                <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 20 }}>Browse available tasks and help deliver food to those in need!</p>
                <Link to="/volunteer/tasks" style={{ padding: '12px 24px', borderRadius: 12, background: 'linear-gradient(135deg,#10B981,#34D399)', color: '#FFF', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
                  🎯 Find Tasks
                </Link>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {activeTasks.map(task => {
                const sc = STATUS_CFG[task.status];
                const photo = task.photos.find(p => p.is_primary) || task.photos[0];
                const isLoading = actionLoading === task.id;
                return (
                  <div key={task.id} style={{ background: '#FFF', borderRadius: 18, border: `1.5px solid ${sc?.border || '#D1FAE5'}`, boxShadow: '0 2px 10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div style={{ display: 'flex' }}>
                      <div style={{ width: 130, flexShrink: 0, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        {photo ? <img src={`http://localhost:8000/${photo.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 40 }}>🍱</span>}
                      </div>
                      <div style={{ flex: 1, padding: '16px 20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <h3 style={{ fontWeight: 800, fontSize: 16, color: '#052E16', margin: 0 }}>{task.food_name}</h3>
                          {sc && <span style={{ fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 50, padding: '3px 12px', whiteSpace: 'nowrap', marginLeft: 8 }}>{sc.label}</span>}
                        </div>
                        <div style={{ fontSize: 12, color: '#4B5563', marginBottom: 4 }}>
                          🍽️ {task.quantity} {task.unit} · ~{task.meals_count} meals · {task.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12, fontSize: 12 }}>
                          <div style={{ background: '#F8FAFC', borderRadius: 8, padding: '8px 10px' }}>
                            <div style={{ fontWeight: 700, color: '#374151', marginBottom: 2 }}>📤 Pickup From</div>
                            <div style={{ color: '#4B5563' }}>{task.donor?.organization_name || task.donor?.full_name}</div>
                            <div style={{ color: '#6B7280' }}>📞 {task.donor?.phone_number}</div>
                            <div style={{ color: '#6B7280' }}>📍 {task.city || task.pickup_address}</div>
                          </div>
                          <div style={{ background: '#F0FDF4', borderRadius: 8, padding: '8px 10px' }}>
                            <div style={{ fontWeight: 700, color: '#374151', marginBottom: 2 }}>📥 Deliver To</div>
                            <div style={{ color: '#4B5563' }}>{task.receiver_info?.organization_name || task.receiver_info?.full_name || 'Receiver'}</div>
                            <div style={{ color: '#6B7280' }}>📞 {task.receiver_info?.phone_number || '—'}</div>
                            <div style={{ color: '#6B7280' }}>📍 {task.receiver_info?.city ?? task.receiver_info?.address ?? '—'}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {task.status === 'VOLUNTEER_ASSIGNED' && (
                            <button disabled={isLoading} onClick={() => doPickup(task.id, task.food_name)}
                              style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: isLoading ? '#E5E7EB' : 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: isLoading ? '#9CA3AF' : '#1C1917', fontWeight: 800, fontSize: 13, cursor: isLoading ? 'not-allowed' : 'pointer' }}>
                              {isLoading ? '⏳...' : '🚴 Mark Picked Up'}
                            </button>
                          )}
                          {task.status === 'PICKUP_IN_PROGRESS' && (
                            <button disabled={isLoading} onClick={() => doDeliver(task.id, task.food_name)}
                              style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: isLoading ? '#E5E7EB' : 'linear-gradient(135deg,#10B981,#34D399)', color: isLoading ? '#9CA3AF' : '#FFF', fontWeight: 800, fontSize: 13, cursor: isLoading ? 'not-allowed' : 'pointer' }}>
                              {isLoading ? '⏳...' : '✅ Mark Delivered'}
                            </button>
                          )}
                        </div>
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

export default VolunteerDashboardPage;
