import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { FileText, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';

interface Application {
  id: number; application_number: string; status: string; submitted_at: string;
  program_name: string; school_name: string; duration: string; level: string; admin_comments: string;
}

export default function StudentApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [selected, setSelected] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/students/applications').then(setApps).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string }> = {
    pending: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    under_review: { icon: Eye, color: 'text-blue-600', bg: 'bg-blue-100' },
    accepted: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
    rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100' },
  };

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Applications</h1>

      {apps.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">You haven't submitted any applications yet.</p>
          <a href="/student/schools" className="text-blue-600 hover:underline text-sm">Browse schools to apply</a>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map(app => {
            const sc = statusConfig[app.status] || statusConfig.pending;
            const Icon = sc.icon;
            return (
              <div key={app.id} className="bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{app.program_name}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${sc.bg} ${sc.color}`}>
                        <Icon className="h-3 w-3" /> {app.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{app.school_name}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span>App #: <span className="font-mono text-gray-600">{app.application_number}</span></span>
                      <span>Submitted: {new Date(app.submitted_at).toLocaleDateString()}</span>
                      {app.duration && <span>Duration: {app.duration}</span>}
                    </div>
                  </div>
                  <button onClick={() => setSelected(selected?.id === app.id ? null : app)}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium shrink-0">
                    {selected?.id === app.id ? 'Close' : 'Details'}
                  </button>
                </div>
                {selected?.id === app.id && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div><span className="text-gray-500">Status:</span> <span className={`font-medium ${sc.color}`}>{app.status.replace('_', ' ').toUpperCase()}</span></div>
                      <div><span className="text-gray-500">Level:</span> <span className="text-gray-900">{app.level || 'N/A'}</span></div>
                      <div><span className="text-gray-500">Submitted:</span> <span className="text-gray-900">{new Date(app.submitted_at).toLocaleString()}</span></div>
                    </div>
                    {app.admin_comments && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">School Comments:</p>
                        <p className="text-sm text-gray-700">{app.admin_comments}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
