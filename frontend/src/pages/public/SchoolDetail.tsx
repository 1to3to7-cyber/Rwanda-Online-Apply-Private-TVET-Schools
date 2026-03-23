import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { MapPin, Phone, Mail, Globe, Clock, Users, DollarSign } from 'lucide-react';

interface Program {
  id: number; name: string; description: string; duration: string; level: string;
  requirements: string; capacity: number; enrolled: number; tuition_fee: number; deadline: string;
}

interface SchoolData {
  id: number; name: string; code: string; description: string; province: string;
  district: string; address: string; phone: string; email: string; website: string;
  programs: Program[];
}

export default function SchoolDetail() {
  const { id } = useParams();
  const [school, setSchool] = useState<SchoolData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/schools/${id}`).then(setSchool).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>;
  if (!school) return <div className="text-center py-20 text-gray-500">School not found</div>;

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-blue-200 text-sm font-mono mb-2">{school.code}</p>
          <h1 className="text-4xl font-bold mb-4">{school.name}</h1>
          <div className="flex flex-wrap gap-4 text-blue-100">
            {school.province && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {school.province}{school.district ? `, ${school.district}` : ''}</span>}
            {school.phone && <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {school.phone}</span>}
            {school.email && <span className="flex items-center gap-1"><Mail className="h-4 w-4" /> {school.email}</span>}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
            <p className="text-gray-600 mb-8 leading-relaxed">{school.description || 'No description available.'}</p>

            <h2 className="text-2xl font-bold text-gray-900 mb-6">Programs ({school.programs?.length || 0})</h2>
            {school.programs?.length === 0 ? (
              <p className="text-gray-500">No programs available yet.</p>
            ) : (
              <div className="space-y-4">
                {school.programs?.map(prog => (
                  <div key={prog.id} className="bg-white border rounded-xl p-6 hover:shadow-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 text-lg">{prog.name}</h3>
                        {prog.level && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{prog.level}</span>}
                      </div>
                      <Link to={`/programs/${prog.id}`} className="text-sm text-blue-600 hover:text-blue-700 font-medium">View Details</Link>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{prog.description || 'No description'}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      {prog.duration && <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {prog.duration}</span>}
                      {prog.capacity > 0 && <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {prog.enrolled}/{prog.capacity} enrolled</span>}
                      {prog.tuition_fee && <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" /> {prog.tuition_fee.toLocaleString()} RWF</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="bg-white border rounded-xl p-6 sticky top-20">
              <h3 className="font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3 text-sm">
                {school.address && <div className="flex items-start gap-2"><MapPin className="h-4 w-4 text-gray-400 mt-0.5" /><span className="text-gray-600">{school.address}</span></div>}
                {school.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-gray-400" /><span className="text-gray-600">{school.phone}</span></div>}
                {school.email && <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-gray-400" /><span className="text-gray-600">{school.email}</span></div>}
                {school.website && <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-gray-400" /><a href={school.website} className="text-blue-600 hover:underline" target="_blank" rel="noreferrer">{school.website}</a></div>}
              </div>
              <Link to="/register" className="block mt-6 text-center bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700">
                Apply Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
