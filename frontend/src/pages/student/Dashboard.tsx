import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { FileText, Clock, CheckCircle, Bell, School, ArrowRight } from 'lucide-react';

interface DashboardData {
  stats: { total_applications: number; pending: number; accepted: number; rejected: number; unread_notifications: number };
  recent_applications: { id: number; application_number: string; status: string; submitted_at: string; program_name: string; school_name: string }[];
  announcements: { id: number; title: string; content: string; created_at: string }[];
}

export default function StudentDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api.get('/api/students/dashboard').then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    under_review: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Student Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: FileText, label: 'Total Applications', value: data.stats.total_applications, color: 'bg-blue-50 text-blue-600' },
          { icon: Clock, label: 'Pending', value: data.stats.pending, color: 'bg-yellow-50 text-yellow-600' },
          { icon: CheckCircle, label: 'Accepted', value: data.stats.accepted, color: 'bg-green-50 text-green-600' },
          { icon: Bell, label: 'Unread Notifications', value: data.stats.unread_notifications, color: 'bg-purple-50 text-purple-600' },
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
            <Link to="/student/applications" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {data.recent_applications.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p>No applications yet</p>
              <Link to="/student/schools" className="text-blue-600 text-sm hover:underline mt-1 inline-block">Browse Schools</Link>
            </div>
          ) : (
            <div className="divide-y">
              {data.recent_applications.map(app => (
                <Link key={app.id} to={`/student/applications`} className="flex items-center justify-between p-4 hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{app.program_name}</p>
                    <p className="text-xs text-gray-500">{app.school_name} &middot; {app.application_number}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[app.status] || 'bg-gray-100 text-gray-600'}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link to="/student/schools" className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-medium">
                <School className="h-4 w-4" /> Browse Schools
              </Link>
              <Link to="/student/profile" className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100 text-sm font-medium">
                <FileText className="h-4 w-4" /> Update Profile
              </Link>
              <Link to="/student/notifications" className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100 text-sm font-medium">
                <Bell className="h-4 w-4" /> View Notifications
              </Link>
            </div>
          </div>

          {data.announcements.length > 0 && (
            <div className="bg-white rounded-xl border p-5">
              <h2 className="font-semibold text-gray-900 mb-3">Announcements</h2>
              <div className="space-y-3">
                {data.announcements.map(ann => (
                  <div key={ann.id} className="border-l-2 border-blue-400 pl-3">
                    <p className="text-sm font-medium text-gray-900">{ann.title}</p>
                    <p className="text-xs text-gray-500 line-clamp-2">{ann.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
