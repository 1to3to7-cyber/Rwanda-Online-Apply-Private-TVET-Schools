import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Users, School, BookOpen, FileText, ArrowRight } from 'lucide-react';

interface DashboardData {
  stats: {
    total_users: number; total_students: number; total_school_admins: number;
    total_schools: number; approved_schools: number; pending_schools: number;
    total_programs: number; total_applications: number;
    pending_applications: number; accepted_applications: number; rejected_applications: number;
  };
  recent_schools: { id: number; name: string; status: string; created_at: string; admin_name: string }[];
  recent_applications: { id: number; application_number: string; status: string; submitted_at: string; student_name: string; program_name: string; school_name: string }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get('/api/admin/dashboard').then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    under_review: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Users, label: 'Total Users', value: data.stats.total_users, color: 'bg-blue-50 text-blue-600' },
          { icon: School, label: 'Total Schools', value: data.stats.total_schools, sub: `${data.stats.pending_schools} pending`, color: 'bg-green-50 text-green-600' },
          { icon: BookOpen, label: 'Programs', value: data.stats.total_programs, color: 'bg-purple-50 text-purple-600' },
          { icon: FileText, label: 'Applications', value: data.stats.total_applications, sub: `${data.stats.pending_applications} pending`, color: 'bg-orange-50 text-orange-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color}`}><stat.icon className="h-5 w-5" /></div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
                {stat.sub && <div className="text-xs text-gray-400">{stat.sub}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent School Registrations</h2>
            <Link to="/admin/schools" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">View All <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {data.recent_schools.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No schools registered yet.</div>
          ) : (
            <div className="divide-y">
              {data.recent_schools.map(school => (
                <div key={school.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{school.name}</p>
                    <p className="text-xs text-gray-500">by {school.admin_name} &middot; {new Date(school.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[school.status] || ''}`}>
                    {school.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link to="/admin/applications" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">View All <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {data.recent_applications.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No applications yet.</div>
          ) : (
            <div className="divide-y">
              {data.recent_applications.map(app => (
                <div key={app.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{app.student_name}</p>
                    <p className="text-xs text-gray-500">{app.program_name} @ {app.school_name}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[app.status] || ''}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
