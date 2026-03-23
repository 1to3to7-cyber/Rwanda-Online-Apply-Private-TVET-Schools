import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { BookOpen, Search, School } from 'lucide-react';

interface ProgramItem {
  id: number; name: string; description: string; duration: string; level: string;
  capacity: number; enrolled: number; tuition_fee: number; deadline: string;
  school_name: string; school_id: number; province: string; is_active: number;
}

export default function ManagePrograms() {
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    api.get(`/api/programs?${params}`).then(data => setPrograms(data.programs || data)).catch(() => {}).finally(() => setLoading(false));
  }, [search]);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Programs</h1>

      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input type="text" placeholder="Search programs..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500" />
      </div>

      {programs.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No programs found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Program</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">School</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Level</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Duration</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Capacity</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {programs.map(prog => (
                  <tr key={prog.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-sm">{prog.name}</p>
                      <p className="text-xs text-gray-500 line-clamp-1">{prog.description || ''}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-sm text-gray-600">
                        <School className="h-3.5 w-3.5" /> {prog.school_name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{prog.level || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{prog.duration || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{prog.capacity > 0 ? `${prog.enrolled}/${prog.capacity}` : '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{prog.tuition_fee ? `${prog.tuition_fee.toLocaleString()} RWF` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
