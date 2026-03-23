import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReportData {
  monthly_applications: { month: string; total: number; accepted: number; rejected: number; pending: number }[];
  program_breakdown: { name: string; total: number; accepted: number; rejected: number; pending: number }[];
}

export default function SchoolReports() {
  const [data, setData] = useState<ReportData | null>(null);

  useEffect(() => {
    api.get('/api/school-admin/reports').then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reports & Analytics</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Monthly Applications</h2>
          {data.monthly_applications.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.monthly_applications}>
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
          <h2 className="font-semibold text-gray-900 mb-4">Applications by Program</h2>
          {data.program_breakdown.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No data yet</p>
          ) : (
            <div className="space-y-3">
              {data.program_breakdown.map((prog, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">{prog.name}</span>
                    <span className="text-sm text-gray-500">{prog.total} total</span>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="text-green-600">{prog.accepted} accepted</span>
                    <span className="text-yellow-600">{prog.pending} pending</span>
                    <span className="text-red-600">{prog.rejected} rejected</span>
                  </div>
                  {prog.total > 0 && (
                    <div className="mt-2 flex rounded-full h-2 overflow-hidden bg-gray-200">
                      {prog.accepted > 0 && <div className="bg-green-500" style={{ width: `${(prog.accepted / prog.total) * 100}%` }} />}
                      {prog.pending > 0 && <div className="bg-yellow-500" style={{ width: `${(prog.pending / prog.total) * 100}%` }} />}
                      {prog.rejected > 0 && <div className="bg-red-500" style={{ width: `${(prog.rejected / prog.total) * 100}%` }} />}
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
