import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Search, MapPin, BookOpen, School } from 'lucide-react';

interface SchoolItem {
  id: number; name: string; code: string; description: string;
  province: string; district: string; program_count: number;
}

export default function Schools() {
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [search, setSearch] = useState('');
  const [province, setProvince] = useState('');
  const [loading, setLoading] = useState(true);

  const provinces = ['Kigali', 'Eastern', 'Western', 'Northern', 'Southern'];

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (province) params.set('province', province);
    api.get(`/api/schools?${params}`).then(data => setSchools(data.schools || [])).catch(() => {}).finally(() => setLoading(false));
  }, [search, province]);

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Browse Schools</h1>
          <p className="text-blue-100 text-lg">Discover approved private TVET schools across Rwanda</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input type="text" placeholder="Search schools..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" />
          </div>
          <select value={province} onChange={e => setProvince(e.target.value)}
            className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All Provinces</option>
            {provinces.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">Loading schools...</div>
        ) : schools.length === 0 ? (
          <div className="text-center py-16">
            <School className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No schools found. Try adjusting your search.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schools.map(school => (
              <Link key={school.id} to={`/schools/${school.id}`} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow p-6">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                    <School className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{school.name}</h3>
                    {school.code && <p className="text-xs text-blue-600 font-mono">{school.code}</p>}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{school.description || 'No description available'}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {school.province || 'Rwanda'}</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-4 w-4" /> {school.program_count} programs</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
