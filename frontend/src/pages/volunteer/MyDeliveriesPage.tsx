import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

interface Task {
  id: string; food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: number; unit: string; meals_count: number;
  pickup_deadline: string; pickup_address: string; city: string | null; status: string;
  assigned_at: string | null; picked_up_at: string | null; delivered_at: string | null;
  photos: { photo_path: string; is_primary: boolean }[];
  donor: { full_name: string; phone_number: string; organization_name: string | null } | null;
  receiver_info: { full_name: string; phone_number: string; organization_name: string | null; address: string | null; city: string | null } | null;
}

const STATUS_CFG: Record<string, { color: string; bg: string; border: string; label: string; step: number }> = {
  VOLUNTEER_ASSIGNED:  { color: '#0369A1', bg: '#E0F2FE', border: '#BAE6FD', label: '🎯 Assigned',      step: 1 },
  PICKUP_IN_PROGRESS:  { color: '#EA580C', bg: '#FFF7ED', border: '#FED7AA', label: '🚴 Picking Up',    step: 2 },
  DELIVERED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '✅ Delivered',     step: 3 },
  COMPLETED:           { color: '#059669', bg: '#F0FDF4', border: '#A7F3D0', label: '🎉 Completed',     step: 3 },
};

const FILTERS = ['ALL', 'VOLUNTEER_ASSIGNED', 'PICKUP_IN_PROGRESS', 'DELIVERED', 'COMPLETED'];
const STEPS   = ['Accepted', 'Food Picked Up', 'Delivered'];
const fmt     = (d: string | null) => d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

const MyDeliveriesPage: React.FC = () => {
  const [tasks, setTasks]     = useState<Task[]>([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter]   = useState('ALL');
  const [toast, setToast]     = useState('');
  const [acting, setActing]   = useState<string | null>(null);

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3200); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'ALL') params.status = filter;
      const res = await api.get('/volunteer/deliveries', { params });
      setTasks(res.data.tasks);
      setTotal(res.data.total);
    } catch { showToast('Failed to load.'); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const doAction = async (id: string, endpoint: string, msg: string) => {
    setActing(id);
    try {
      await api.post(`/volunteer/tasks/${id}/${endpoint}`);
      showToast(msg);
      load();
    } catch (err: unknown) {
      showToast((err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error');
    } finally { setActing(null); }
  };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, background: '#052E16', color: '#FFF', padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>{toast}</div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#052E16', margin: '0 0 6px' }}>My Deliveries 🚴</h1>
          <p style={{ color: '#6B7280', fontSize: 14, margin: 0 }}>{total} delivery task{total !== 1 ? 's' : ''} total</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {FILTERS.map(f => {
          const sc = f !== 'ALL' ? STATUS_CFG[f] : null;
          return (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '8px 16px', borderRadius: 50, border: `2px solid ${filter === f ? '#10B981' : '#D1FAE5'}`, background: filter === f ? '#F0FDF4' : '#FFF', color: filter === f ? '#059669' : '#6B7280', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
              {f === 'ALL' ? '📋 All' : sc?.label || f}
            </button>
          );
        })}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px', color: '#6B7280' }}>⏳ Loading...</div>}

      {!loading && tasks.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px', background: '#FFF', borderRadius: 20, border: '1.5px solid #D1FAE5' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>📭</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#052E16', marginBottom: 8 }}>No deliveries yet</h2>
          <p style={{ color: '#6B7280', fontSize: 14 }}>Accept available tasks and start delivering food!</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {tasks.map(task => {
          const sc   = STATUS_CFG[task.status];
          const photo = task.photos.find(p => p.is_primary) || task.photos[0];
          const step  = sc?.step ?? 0;
          const isAct = acting === task.id;

          return (
            <div key={task.id} style={{ background: '#FFF', borderRadius: 18, border: `1.5px solid ${sc?.border || '#D1FAE5'}`, boxShadow: '0 2px 10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <div style={{ display: 'flex' }}>
                {/* Photo */}
                <div style={{ width: 140, flexShrink: 0, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {photo ? <img src={`http://localhost:8000/${photo.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 40 }}>🍱</span>}
                </div>

                {/* Content */}
                <div style={{ flex: 1, padding: '18px 20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <h3 style={{ fontWeight: 800, fontSize: 16, color: '#052E16', margin: 0 }}>{task.food_name}</h3>
                    {sc && <span style={{ fontSize: 11, fontWeight: 700, background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 50, padding: '3px 12px', whiteSpace: 'nowrap', marginLeft: 8 }}>{sc.label}</span>}
                  </div>

                  <div style={{ fontSize: 12, color: '#4B5563', marginBottom: 10, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span>🍽️ {task.quantity} {task.unit} · ~{task.meals_count} meals</span>
                    <span>{task.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}</span>
                  </div>

                  {/* Route row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12, fontSize: 12 }}>
                    <div style={{ background: '#FFFBEB', borderRadius: 8, padding: '8px 10px' }}>
                      <div style={{ fontWeight: 700, color: '#92400E', marginBottom: 2 }}>📤 Pickup From</div>
                      <div style={{ color: '#78716C' }}>{task.donor?.organization_name || task.donor?.full_name}</div>
                      <div style={{ color: '#78716C' }}>📞 {task.donor?.phone_number}</div>
                      <div style={{ color: '#78716C' }}>📍 {task.city || task.pickup_address}</div>
                    </div>
                    <div style={{ background: '#F0FDF4', borderRadius: 8, padding: '8px 10px' }}>
                      <div style={{ fontWeight: 700, color: '#14532D', marginBottom: 2 }}>📥 Deliver To</div>
                      <div style={{ color: '#374151' }}>{task.receiver_info?.organization_name || task.receiver_info?.full_name || 'Receiver'}</div>
                      <div style={{ color: '#374151' }}>📞 {task.receiver_info?.phone_number || '—'}</div>
                      <div style={{ color: '#374151' }}>📍 {task.receiver_info?.city || task.receiver_info?.address || '—'}</div>
                    </div>
                  </div>

                  {/* Progress tracker */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {STEPS.map((s, i) => (
                        <React.Fragment key={s}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                            <div style={{ width: 30, height: 30, borderRadius: '50%', background: i < step ? 'linear-gradient(135deg,#10B981,#34D399)' : '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: i < step ? '#FFF' : '#9CA3AF', fontWeight: 700 }}>
                              {i < step ? '✓' : i + 1}
                            </div>
                            <div style={{ fontSize: 9, color: i < step ? '#059669' : '#9CA3AF', fontWeight: 600, textAlign: 'center', maxWidth: 70 }}>{s}</div>
                          </div>
                          {i < STEPS.length - 1 && (
                            <div style={{ flex: 1, height: 2, background: i < step - 1 ? '#10B981' : '#E5E7EB', margin: '0 0 18px' }} />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div style={{ fontSize: 11, color: '#9CA3AF', marginBottom: 10, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {task.assigned_at  && <span>🎯 Assigned: {fmt(task.assigned_at)}</span>}
                    {task.picked_up_at && <span>🚴 Picked up: {fmt(task.picked_up_at)}</span>}
                    {task.delivered_at && <span>✅ Delivered: {fmt(task.delivered_at)}</span>}
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {task.status === 'VOLUNTEER_ASSIGNED' && (
                      <button disabled={isAct} onClick={() => doAction(task.id, 'pickup', `🚴 "${task.food_name}" picked up!`)}
                        style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: isAct ? '#E5E7EB' : 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: isAct ? '#9CA3AF' : '#1C1917', fontWeight: 800, fontSize: 13, cursor: isAct ? 'not-allowed' : 'pointer' }}>
                        {isAct ? '⏳...' : '🚴 Mark Picked Up'}
                      </button>
                    )}
                    {task.status === 'PICKUP_IN_PROGRESS' && (
                      <button disabled={isAct} onClick={() => doAction(task.id, 'deliver', `✅ "${task.food_name}" delivered!`)}
                        style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: isAct ? '#E5E7EB' : 'linear-gradient(135deg,#10B981,#34D399)', color: isAct ? '#9CA3AF' : '#FFF', fontWeight: 800, fontSize: 13, cursor: isAct ? 'not-allowed' : 'pointer' }}>
                        {isAct ? '⏳...' : '✅ Mark Delivered'}
                      </button>
                    )}
                    {(task.status === 'DELIVERED' || task.status === 'COMPLETED') && (
                      <div style={{ padding: '10px 20px', borderRadius: 10, background: '#F0FDF4', border: '1.5px solid #A7F3D0', color: '#15803D', fontWeight: 700, fontSize: 13 }}>
                        🎉 Delivery Completed!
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

export default MyDeliveriesPage;
