import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Bell, Check, CheckCheck } from 'lucide-react';

interface Notification {
  id: number; title: string; message: string; type: string; is_read: number; link: string; created_at: string;
}

export default function StudentNotifications() {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/api/students/notifications').then(setNotifs).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: number) => {
    await api.put(`/api/students/notifications/${id}/read`);
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
  };

  const markAllRead = async () => {
    await api.put('/api/students/notifications/read-all');
    setNotifs(prev => prev.map(n => ({ ...n, is_read: 1 })));
  };

  const typeColors: Record<string, string> = {
    success: 'border-l-green-500',
    warning: 'border-l-yellow-500',
    error: 'border-l-red-500',
    info: 'border-l-blue-500',
  };

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        {notifs.some(n => !n.is_read) && (
          <button onClick={markAllRead} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium">
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        )}
      </div>

      {notifs.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map(notif => (
            <div key={notif.id}
              className={`bg-white rounded-xl border border-l-4 p-4 ${typeColors[notif.type] || 'border-l-gray-300'} ${
                !notif.is_read ? 'bg-blue-50/50' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className={`text-sm font-medium ${!notif.is_read ? 'text-gray-900' : 'text-gray-600'}`}>{notif.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{notif.message}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(notif.created_at).toLocaleString()}</p>
                </div>
                {!notif.is_read && (
                  <button onClick={() => markRead(notif.id)} className="text-blue-600 hover:text-blue-700 shrink-0" title="Mark as read">
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
