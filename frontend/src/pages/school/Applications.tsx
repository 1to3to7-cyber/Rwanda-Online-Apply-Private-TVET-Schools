import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { FileText, Eye, CheckCircle, XCircle, Clock, X, User } from 'lucide-react';

interface Application {
  id: number; application_number: string; status: string; submitted_at: string;
  program_name: string; student_name: string; student_email: string; motivation_letter: string;
}

interface AppDetail {
  id: number; application_number: string; status: string; submitted_at: string; motivation_letter: string;
  program_name: string; student_name: string; student_email: string; student_phone: string;
  admin_comments: string; documents: { id: number; name: string; file_type: string }[];
  student_profile: { education_level: string; previous_school: string; gender: string; province: string };
}

export default function SchoolApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [filter, setFilter] = useState('');
  const [detail, setDetail] = useState<AppDetail | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    const params = filter ? `?status=${filter}` : '';
    api.get(`/api/school-admin/applications${params}`).then(setApps).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const viewDetail = async (id: number) => {
    const data = await api.get(`/api/school-admin/applications/${id}`);
    setDetail(data);
    setReviewComment(data.admin_comments || '');
  };

  const handleReview = async (status: string) => {
    if (!detail) return;
    setReviewing(true);
    try {
      await api.put(`/api/school-admin/applications/${detail.id}/review`, { status, admin_comments: reviewComment });
      setDetail(null);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Review failed');
    } finally {
      setReviewing(false);
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    under_review: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Applications</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'pending', 'under_review', 'accepted', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}>
            {s ? s.replace('_', ' ') : 'All'}
          </button>
        ))}
      </div>

      {apps.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No applications found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map(app => (
            <div key={app.id} className="bg-white rounded-xl border p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="font-medium text-gray-900 text-sm">{app.student_name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[app.status] || ''}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{app.program_name} &middot; {app.application_number} &middot; {new Date(app.submitted_at).toLocaleDateString()}</p>
              </div>
              <button onClick={() => viewDetail(app.id)}
                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium shrink-0">
                <Eye className="h-4 w-4" /> Review
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Application Review</h2>
              <button onClick={() => setDetail(null)}><X className="h-5 w-5 text-gray-400" /></button>
            </div>

            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Student</p>
                  <p className="font-medium text-gray-900">{detail.student_name}</p>
                  <p className="text-sm text-gray-500">{detail.student_email}</p>
                  {detail.student_phone && <p className="text-sm text-gray-500">{detail.student_phone}</p>}
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500">Application</p>
                  <p className="font-medium text-gray-900 font-mono text-sm">{detail.application_number}</p>
                  <p className="text-sm text-gray-500">{detail.program_name}</p>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${statusColors[detail.status] || ''}`}>
                    {detail.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {detail.student_profile && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Student Profile</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {detail.student_profile.education_level && <p><span className="text-gray-500">Education:</span> {detail.student_profile.education_level}</p>}
                    {detail.student_profile.previous_school && <p><span className="text-gray-500">Prev School:</span> {detail.student_profile.previous_school}</p>}
                    {detail.student_profile.gender && <p><span className="text-gray-500">Gender:</span> {detail.student_profile.gender}</p>}
                    {detail.student_profile.province && <p><span className="text-gray-500">Province:</span> {detail.student_profile.province}</p>}
                  </div>
                </div>
              )}

              {detail.motivation_letter && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-600 mb-1">Motivation Letter</p>
                  <p className="text-sm text-gray-700">{detail.motivation_letter}</p>
                </div>
              )}

              {detail.documents.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Documents ({detail.documents.length})</p>
                  <div className="space-y-1">
                    {detail.documents.map(doc => (
                      <div key={doc.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg text-sm">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">{doc.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Review Comments</label>
                <textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)} rows={3}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Add comments for the student..." />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => handleReview('accepted')} disabled={reviewing}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50">
                  <CheckCircle className="h-4 w-4" /> Accept
                </button>
                <button onClick={() => handleReview('under_review')} disabled={reviewing}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50">
                  <Clock className="h-4 w-4" /> Under Review
                </button>
                <button onClick={() => handleReview('rejected')} disabled={reviewing}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2.5 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50">
                  <XCircle className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
