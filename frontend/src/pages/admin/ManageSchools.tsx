import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { School, CheckCircle, XCircle, Key, X, Clock } from 'lucide-react';

interface SchoolItem {
  id: number; name: string; code: string; status: string; province: string;
  admin_name: string; admin_email: string; created_at: string;
  verification_code: string; verification_code_generated_at: string;
  program_count: number; application_count: number;
}

export default function ManageSchools() {
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SchoolItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = () => {
    const params = filter ? `?status=${filter}` : '';
    api.get(`/api/admin/schools${params}`).then(data => setSchools(data.schools || data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const handleApprove = async (id: number) => {
    setActionLoading(true);
    try {
      await api.put(`/api/admin/schools/${id}/approve`);
      load();
      setSelected(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Approve failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id: number) => {
    setActionLoading(true);
    try {
      await api.put(`/api/admin/schools/${id}/reject`, { reason: rejectReason });
      load();
      setSelected(null);
      setRejectReason('');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Reject failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateCode = async (id: number) => {
    try {
      const data = await api.post(`/api/admin/schools/${id}/verification-code`);
      alert(`Verification code: ${data.verification_code}`);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to generate code');
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };
  const statusIcons: Record<string, typeof Clock> = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle,
  };

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Schools</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {schools.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <School className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No schools found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {schools.map(school => {
            const StatusIcon = statusIcons[school.status] || Clock;
            return (
              <div key={school.id} className="bg-white rounded-xl border p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{school.name}</h3>
                      {school.code && <span className="text-xs text-blue-600 font-mono">{school.code}</span>}
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[school.status] || ''}`}>
                        <StatusIcon className="h-3 w-3" /> {school.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">Admin: {school.admin_name} ({school.admin_email})</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-400">
                      {school.province && <span>Province: {school.province}</span>}
                      <span>Programs: {school.program_count}</span>
                      <span>Applications: {school.application_count}</span>
                      <span>Registered: {new Date(school.created_at).toLocaleDateString()}</span>
                    </div>
                    {school.verification_code && (
                      <p className="text-xs text-blue-600 mt-1">Verification Code: <span className="font-mono font-bold">{school.verification_code}</span></p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {school.status === 'pending' && (
                      <>
                        <button onClick={() => handleApprove(school.id)} disabled={actionLoading}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50">
                          <CheckCircle className="h-4 w-4" /> Approve
                        </button>
                        <button onClick={() => setSelected(school)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">
                          <XCircle className="h-4 w-4" /> Reject
                        </button>
                      </>
                    )}
                    {school.status === 'approved' && !school.verification_code && (
                      <button onClick={() => handleGenerateCode(school.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                        <Key className="h-4 w-4" /> Generate Code
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Reject School</h2>
              <button onClick={() => setSelected(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Rejecting: <strong>{selected.name}</strong></p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Rejection</label>
              <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3}
                className="w-full px-3 py-2 border rounded-lg resize-none" placeholder="Enter reason..." />
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleReject(selected.id)} disabled={actionLoading}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50">
                Confirm Reject
              </button>
              <button onClick={() => setSelected(null)} className="flex-1 border text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
