import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Save, Settings as SettingsIcon } from 'lucide-react';

interface SettingsData {
  platform_name: string;
  platform_email: string;
  verification_wait_hours: string;
}

export default function Settings() {
  const [form, setForm] = useState<SettingsData>({ platform_name: '', platform_email: '', verification_wait_hours: '24' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/api/admin/settings').then(data => {
      setForm({
        platform_name: data.platform_name || '',
        platform_email: data.platform_email || '',
        verification_wait_hours: data.verification_wait_hours || '24',
      });
    }).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/api/admin/settings', form);
      setMessage('Settings saved successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Settings</h1>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">{message}</div>}

      <form onSubmit={handleSave} className="max-w-2xl space-y-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-gray-400" /> General Settings
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Platform Name</label>
              <input type="text" value={form.platform_name} onChange={e => setForm({ ...form, platform_name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Platform Email</label>
              <input type="email" value={form.platform_email} onChange={e => setForm({ ...form, platform_email: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Verification Settings</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Verification Wait Time (hours)</label>
            <input type="number" value={form.verification_wait_hours}
              onChange={e => setForm({ ...form, verification_wait_hours: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" min="0" />
            <p className="text-xs text-gray-500 mt-1">How long after school registration before a verification code can be generated.</p>
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
