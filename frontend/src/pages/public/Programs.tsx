import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Search, Clock, Users, DollarSign, BookOpen, School } from 'lucide-react';

interface ProgramItem {
  id: number; name: string; description: string; duration: string; level: string;
  capacity: number; enrolled: number; tuition_fee: number; deadline: string;
  school_name: string; school_id: number; province: string;
}

export default function Programs() {
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(true);

  const levels = ['Certificate', 'Diploma', 'Advanced Diploma', 'Level 3', 'Level 4', 'Level 5'];

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (level) params.set('level', level);
    api.get(`/api/programs?${params}`).then(data => setPrograms(data.programs || [])).catch(() => {}).finally(() => setLoading(false));
  }, [search, level]);

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Browse Programs</h1>
          <p className="text-blue-100 text-lg">Explore TVET programs across all approved schools</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input type="text" placeholder="Search programs..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" />
          </div>
          <select value={level} onChange={e => setLevel(e.target.value)}
            className="px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="">All Levels</option>
            {levels.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-500">Loading programs...</div>
        ) : programs.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No programs found. Try adjusting your search.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map(prog => (
              <Link key={prog.id} to={`/programs/${prog.id}`} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow p-6">
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900 mb-1">{prog.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <School className="h-4 w-4" /> {prog.school_name}
                  </div>
                </div>
                {prog.level && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{prog.level}</span>}
                <p className="text-sm text-gray-600 mt-3 mb-4 line-clamp-2">{prog.description || 'No description'}</p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                  {prog.duration && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {prog.duration}</span>}
                  {prog.capacity > 0 && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {prog.enrolled}/{prog.capacity}</span>}
                  {prog.tuition_fee && <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {prog.tuition_fee.toLocaleString()} RWF</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
