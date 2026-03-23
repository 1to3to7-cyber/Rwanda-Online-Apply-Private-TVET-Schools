import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface AnalyticsData {
  user_growth: { month: string; students: number; school_admins: number }[];
  application_trends: { month: string; total: number; accepted: number; rejected: number; pending: number }[];
  schools_by_province: { province: string; count: number }[];
  applications_by_status: { status: string; count: number }[];
}

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    api.get('/api/admin/analytics').then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Analytics & Reports</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Application Trends</h2>
          {data.application_trends.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No data available yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.application_trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="accepted" fill="#22c55e" name="Accepted" />
                <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
                <Bar dataKey="rejected" fill="#ef4444" name="Rejected" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Applications by Status</h2>
          {data.applications_by_status.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No data available yet</p>
          ) : (
            <div className="flex items-center gap-8">
              <ResponsiveContainer width="50%" height={250}>
                <PieChart>
                  <Pie data={data.applications_by_status} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80}>
                    {data.applications_by_status.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {data.applications_by_status.map((item, i) => (
                  <div key={item.status} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-sm text-gray-600 capitalize">{item.status.replace('_', ' ')}: {item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4">User Growth</h2>
          {data.user_growth.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No data available yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.user_growth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="students" stroke="#3b82f6" name="Students" strokeWidth={2} />
                <Line type="monotone" dataKey="school_admins" stroke="#22c55e" name="School Admins" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Schools by Province</h2>
          {data.schools_by_province.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No data available yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.schools_by_province} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="province" tick={{ fontSize: 12 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" name="Schools" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
