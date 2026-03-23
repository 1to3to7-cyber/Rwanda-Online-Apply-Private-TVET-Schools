import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { BookOpen, FileText, CheckCircle, Clock, ArrowRight, AlertCircle } from 'lucide-react';

interface DashboardData {
  school: { name: string; code: string; status: string; verification_code: string };
  stats: { total_programs: number; active_programs: number; total_applications: number; pending_applications: number; accepted_applications: number; rejected_applications: number };
  recent_applications: { id: number; application_number: string; status: string; submitted_at: string; program_name: string; student_name: string }[];
  programs_stats: { id: number; name: string; capacity: number; enrolled: number; total_applications: number }[];
}

export default function SchoolDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  useEffect(() => {
    api.get('/api/school-admin/dashboard').then(setData).catch(() => {});
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setVerifyError('');
    try {
      await api.post('/api/school-admin/verify', { verification_code: verifyCode });
      window.location.reload();
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  if (!data) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    under_review: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  if (data.school.status === 'pending') {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="bg-white rounded-xl border p-8 text-center">
          <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">School Pending Approval</h2>
          <p className="text-gray-500 mb-6">Your school registration is pending review by the platform administrator. You will receive a verification code once approved.</p>
          {data.school.verification_code && (
            <form onSubmit={handleVerify} className="text-left">
              <label className="block text-sm font-medium text-gray-700 mb-2">Enter Verification Code</label>
              {verifyError && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-3">{verifyError}</div>}
              <input type="text" value={verifyCode} onChange={e => setVerifyCode(e.target.value)}
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 mb-3" placeholder="Enter code" />
              <button type="submit" disabled={verifying} className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
                {verifying ? 'Verifying...' : 'Verify'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{data.school.name}</h1>
          {data.school.code && <p className="text-sm text-blue-600 font-mono">{data.school.code}</p>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: BookOpen, label: 'Active Programs', value: data.stats.active_programs, color: 'bg-blue-50 text-blue-600' },
          { icon: FileText, label: 'Total Applications', value: data.stats.total_applications, color: 'bg-purple-50 text-purple-600' },
          { icon: Clock, label: 'Pending Review', value: data.stats.pending_applications, color: 'bg-yellow-50 text-yellow-600' },
          { icon: CheckCircle, label: 'Accepted', value: data.stats.accepted_applications, color: 'bg-green-50 text-green-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color}`}><stat.icon className="h-5 w-5" /></div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link to="/school/applications" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">View All <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {data.recent_applications.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No applications received yet.</div>
          ) : (
            <div className="divide-y">
              {data.recent_applications.map(app => (
                <Link key={app.id} to="/school/applications" className="flex items-center justify-between p-4 hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{app.student_name}</p>
                    <p className="text-xs text-gray-500">{app.program_name} &middot; {app.application_number}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[app.status] || ''}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Programs Overview</h2>
          {data.programs_stats.length === 0 ? (
            <div className="text-center text-gray-500 py-4">
              <p className="text-sm">No programs yet</p>
              <Link to="/school/programs" className="text-blue-600 text-sm hover:underline">Add a program</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data.programs_stats.map(prog => (
                <div key={prog.id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-900">{prog.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">{prog.total_applications} applications</span>
                    {prog.capacity > 0 && (
                      <span className="text-xs text-gray-500">{prog.enrolled}/{prog.capacity} enrolled</span>
                    )}
                  </div>
                  {prog.capacity > 0 && (
                    <div className="mt-2 bg-gray-200 rounded-full h-1.5">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min((prog.enrolled / prog.capacity) * 100, 100)}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
