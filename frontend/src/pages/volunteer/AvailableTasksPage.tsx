import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

interface Task {
  id: string; food_name: string; food_category: string; is_vegetarian: boolean;
  quantity: number; unit: string; meals_count: number;
  pickup_deadline: string; pickup_address: string; city: string | null;
  status: string; created_at: string; description: string | null;
  photos: { photo_path: string; is_primary: boolean }[];
  donor: { full_name: string; phone_number: string; organization_name: string | null; city: string | null } | null;
  receiver_info: { full_name: string; phone_number: string; organization_name: string | null; address: string | null; city: string | null } | null;
}

const CAT_ICONS: Record<string, string> = { COOKED: '🍛', RAW: '🥬', PACKAGED: '📦', BEVERAGES: '🥤', OTHER: '🍱' };

const timeLeft = (d: string) => {
  const diff = new Date(d).getTime() - Date.now();
  if (diff <= 0) return { label: 'Deadline passed', urgent: true };
  const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000);
  return { label: h > 0 ? `${h}h ${m}m left` : `${m}m left`, urgent: diff < 7200000 };
};

const AvailableTasksPage: React.FC = () => {
  const [tasks, setTasks]       = useState<Task[]>([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [toast, setToast]       = useState('');
  const [city, setCity]         = useState('');
  const [search, setSearch]     = useState('');
  const [isVeg, setIsVeg]       = useState<'all' | 'veg' | 'nonveg'>('all');

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3500); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (city.trim()) params.city = city.trim();
      if (search.trim()) params.search = search.trim();
      if (isVeg === 'veg') params.is_veg = 'true';
      if (isVeg === 'nonveg') params.is_veg = 'false';
      const res = await api.get('/volunteer/tasks', { params });
      setTasks(res.data.tasks);
      setTotal(res.data.total);
    } catch { showToast('Failed to load tasks.'); }
    finally { setLoading(false); }
  }, [city, search, isVeg]);

  useEffect(() => { load(); }, [load]);

  const handleAccept = async (task: Task) => {
    if (!window.confirm(`Accept delivery task for "${task.food_name}"? You will be responsible for picking it up and delivering.`)) return;
    setAccepting(task.id);
    try {
      await api.post(`/volunteer/tasks/${task.id}/accept`);
      showToast(`✅ Task accepted! Go to My Deliveries to track.`);
      load();
    } catch (err: unknown) {
      const d = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      showToast(d || 'Could not accept task.');
    } finally { setAccepting(null); }
  };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1200 }}>
      {toast && (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, background: '#052E16', color: '#FFF', padding: '14px 22px', borderRadius: 14, fontWeight: 600, fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>{toast}</div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 28, color: '#052E16', margin: '0 0 6px' }}>Available Tasks 🎯</h1>
        <p style={{ color: '#6B7280', fontSize: 14, margin: 0 }}>{total} food donation{total !== 1 ? 's' : ''} need a volunteer to deliver</p>
      </div>

      {/* Filters */}
      <div style={{ background: '#FFF', borderRadius: 16, padding: '18px 22px', border: '1.5px solid #D1FAE5', marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search food name..."
          style={{ flex: 2, minWidth: 180, padding: '10px 14px', borderRadius: 10, border: '2px solid #D1FAE5', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }}
          onFocus={e => e.target.style.borderColor = '#10B981'} onBlur={e => e.target.style.borderColor = '#D1FAE5'} />
        <input value={city} onChange={e => setCity(e.target.value)} placeholder="📍 City..."
          style={{ flex: 1, minWidth: 140, padding: '10px 14px', borderRadius: 10, border: '2px solid #D1FAE5', fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif' }}
          onFocus={e => e.target.style.borderColor = '#10B981'} onBlur={e => e.target.style.borderColor = '#D1FAE5'} />
        <div style={{ display: 'flex', gap: 6 }}>
          {(['all', 'veg', 'nonveg'] as const).map(v => (
            <button key={v} onClick={() => setIsVeg(v)}
              style={{ padding: '9px 14px', borderRadius: 50, border: `2px solid ${isVeg === v ? '#10B981' : '#D1FAE5'}`, background: isVeg === v ? '#F0FDF4' : '#FFF', color: isVeg === v ? '#059669' : '#6B7280', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
              {v === 'all' ? '🍱 All' : v === 'veg' ? '🥗 Veg' : '🍖 Non-Veg'}
            </button>
          ))}
        </div>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '60px', color: '#6B7280' }}>⏳ Loading...</div>}

      {!loading && tasks.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px', background: '#FFF', borderRadius: 20, border: '1.5px solid #D1FAE5' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🎯</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 20, color: '#052E16', marginBottom: 8 }}>No tasks available right now</h2>
          <p style={{ color: '#6B7280', fontSize: 14 }}>Check back soon! New food donations are posted regularly.</p>
        </div>
      )}

      {/* Task Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
        {tasks.map(task => {
          const photo = task.photos.find(p => p.is_primary) || task.photos[0];
          const tl = timeLeft(task.pickup_deadline);
          const isAcc = accepting === task.id;
          return (
            <div key={task.id} style={{ background: '#FFF', borderRadius: 20, overflow: 'hidden', border: `1.5px solid ${tl.urgent ? '#FED7AA' : '#D1FAE5'}`, boxShadow: '0 2px 12px rgba(0,0,0,0.05)', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'; }}>
              {/* Photo */}
              <div style={{ height: 160, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                {photo ? <img src={`http://localhost:8000/${photo.photo_path}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 52 }}>{CAT_ICONS[task.food_category] || '🍱'}</span>}
                <div style={{ position: 'absolute', top: 10, left: 10, background: task.is_vegetarian ? '#F0FDF4' : '#FFF7ED', border: `1px solid ${task.is_vegetarian ? '#A7F3D0' : '#FED7AA'}`, borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: task.is_vegetarian ? '#15803D' : '#C2410C' }}>
                  {task.is_vegetarian ? '🥗 Veg' : '🍖 Non-Veg'}
                </div>
                {tl.urgent && <div style={{ position: 'absolute', top: 10, right: 10, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 50, padding: '3px 10px', fontSize: 11, fontWeight: 700, color: '#DC2626' }}>⚠️ Urgent</div>}
              </div>

              {/* Content */}
              <div style={{ padding: '16px 18px 18px' }}>
                <h3 style={{ fontWeight: 800, fontSize: 16, color: '#052E16', margin: '0 0 8px' }}>{task.food_name}</h3>
                {task.description && <p style={{ fontSize: 12, color: '#6B7280', margin: '0 0 10px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{task.description}</p>}

                {/* Quantity */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <div style={{ flex: 1, background: '#F0FDF4', borderRadius: 10, padding: '8px 10px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#059669' }}>{task.quantity}</div>
                    <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>{task.unit.toUpperCase()}</div>
                  </div>
                  <div style={{ flex: 1, background: '#F0FDF4', borderRadius: 10, padding: '8px 10px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 18, color: '#059669' }}>~{task.meals_count}</div>
                    <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>MEALS</div>
                  </div>
                </div>

                {/* Route info */}
                <div style={{ background: '#F8FAFC', borderRadius: 10, padding: '10px 12px', marginBottom: 10, fontSize: 12 }}>
                  <div style={{ marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, color: '#374151' }}>📤 From: </span>
                    <span style={{ color: '#4B5563' }}>{task.donor?.organization_name || task.donor?.full_name} · {task.city || task.pickup_address}</span>
                  </div>
                  <div>
                    <span style={{ fontWeight: 700, color: '#374151' }}>📥 To: </span>
                    <span style={{ color: '#4B5563' }}>{task.receiver_info?.organization_name || task.receiver_info?.full_name || 'Receiver'} · {task.receiver_info?.city || '—'}</span>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: tl.urgent ? '#DC2626' : '#6B7280', fontWeight: tl.urgent ? 700 : 400, marginBottom: 12 }}>⏰ {tl.label}</div>

                <button disabled={isAcc} onClick={() => handleAccept(task)}
                  style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', background: isAcc ? '#E5E7EB' : 'linear-gradient(135deg,#10B981,#34D399)', color: isAcc ? '#9CA3AF' : '#FFF', fontWeight: 800, fontSize: 14, cursor: isAcc ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif' }}>
                  {isAcc ? '⏳ Accepting...' : '🚴 Accept Task'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AvailableTasksPage;
