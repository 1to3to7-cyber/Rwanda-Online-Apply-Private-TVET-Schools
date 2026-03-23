import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Save, Upload, Trash2 } from 'lucide-react';

interface Doc { id: number; name: string; file_type: string; file_size: number; uploaded_at: string }

export default function StudentProfile() {
  const [form, setForm] = useState({
    full_name: '', phone: '', date_of_birth: '', gender: '', national_id: '',
    province: '', district: '', sector: '', education_level: '', previous_school: '',
    graduation_year: '', bio: '',
  });
  const [docs, setDocs] = useState<Doc[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const provinces = ['Kigali', 'Eastern', 'Western', 'Northern', 'Southern'];
  const genders = ['Male', 'Female', 'Other'];
  const educationLevels = ['Primary', 'O-Level', 'A-Level', 'Certificate', 'Diploma', 'Other'];

  useEffect(() => {
    api.get('/api/students/profile').then(data => {
      setForm({
        full_name: data.full_name || '', phone: data.phone || '',
        date_of_birth: data.profile?.date_of_birth || '', gender: data.profile?.gender || '',
        national_id: data.profile?.national_id || '', province: data.profile?.province || '',
        district: data.profile?.district || '', sector: data.profile?.sector || '',
        education_level: data.profile?.education_level || '', previous_school: data.profile?.previous_school || '',
        graduation_year: data.profile?.graduation_year || '', bio: data.profile?.bio || '',
      });
    });
    api.get('/api/students/documents').then(setDocs).catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/api/students/profile', form);
      setMessage('Profile saved successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const doc = await api.upload('/api/students/documents', file);
      setDocs(prev => [...prev, doc]);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    }
    e.target.value = '';
  };

  const handleDeleteDoc = async (id: number) => {
    if (!confirm('Delete this document?')) return;
    await api.delete(`/api/students/documents/${id}`);
    setDocs(prev => prev.filter(d => d.id !== id));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      {message && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">{message}</div>}

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Personal Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input type="text" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                <input type="date" value={form.date_of_birth} onChange={e => setForm({ ...form, date_of_birth: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">Select</option>
                  {genders.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">National ID</label>
                <input type="text" value={form.national_id} onChange={e => setForm({ ...form, national_id: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Location</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
                <select value={form.province} onChange={e => setForm({ ...form, province: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">Select</option>
                  {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                <input type="text" value={form.district} onChange={e => setForm({ ...form, district: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sector</label>
                <input type="text" value={form.sector} onChange={e => setForm({ ...form, sector: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Academic Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Education Level</label>
                <select value={form.education_level} onChange={e => setForm({ ...form, education_level: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
                  <option value="">Select</option>
                  {educationLevels.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Previous School</label>
                <input type="text" value={form.previous_school} onChange={e => setForm({ ...form, previous_school: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Graduation Year</label>
                <input type="text" value={form.graduation_year} onChange={e => setForm({ ...form, graduation_year: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g. 2024" />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" />
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <div className="bg-white rounded-xl border p-6 h-fit">
          <h2 className="font-semibold text-gray-900 mb-4">Documents</h2>
          <label className="flex items-center gap-2 justify-center p-3 border-2 border-dashed rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 text-sm text-gray-600 mb-4">
            <Upload className="h-4 w-4" /> Upload Document
            <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
          </label>
          {docs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center">No documents uploaded</p>
          ) : (
            <div className="space-y-2">
              {docs.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-500">{(doc.file_size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={() => handleDeleteDoc(doc.id)} className="text-red-400 hover:text-red-600 shrink-0 ml-2">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
