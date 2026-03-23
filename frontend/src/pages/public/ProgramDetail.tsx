import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Clock, Users, DollarSign, Calendar, School, MapPin, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface ProgramData {
  id: number; name: string; description: string; duration: string; level: string;
  requirements: string; capacity: number; enrolled: number; tuition_fee: number;
  deadline: string; school_name: string; school_id: number; province: string;
  school_address: string; school_phone: string; school_email: string;
}

export default function ProgramDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [program, setProgram] = useState<ProgramData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/programs/${id}`).then(setProgram).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>;
  if (!program) return <div className="text-center py-20 text-gray-500">Program not found</div>;

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/programs" className="inline-flex items-center gap-1 text-blue-200 hover:text-white text-sm mb-4">
            <ArrowLeft className="h-4 w-4" /> Back to Programs
          </Link>
          <h1 className="text-4xl font-bold mb-2">{program.name}</h1>
          <div className="flex items-center gap-2 text-blue-100">
            <School className="h-4 w-4" />
            <Link to={`/schools/${program.school_id}`} className="hover:text-white">{program.school_name}</Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-3">About this Program</h2>
              <p className="text-gray-600 leading-relaxed">{program.description || 'No description available.'}</p>
            </div>

            {program.requirements && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-3">Requirements</h2>
                <p className="text-gray-600 leading-relaxed">{program.requirements}</p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              {program.duration && (
                <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div><div className="text-xs text-gray-500">Duration</div><div className="font-medium text-gray-900">{program.duration}</div></div>
                </div>
              )}
              {program.level && (
                <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                  <School className="h-5 w-5 text-blue-600" />
                  <div><div className="text-xs text-gray-500">Level</div><div className="font-medium text-gray-900">{program.level}</div></div>
                </div>
              )}
              {program.capacity > 0 && (
                <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                  <Users className="h-5 w-5 text-blue-600" />
                  <div><div className="text-xs text-gray-500">Capacity</div><div className="font-medium text-gray-900">{program.enrolled}/{program.capacity} enrolled</div></div>
                </div>
              )}
              {program.tuition_fee && (
                <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                  <div><div className="text-xs text-gray-500">Tuition Fee</div><div className="font-medium text-gray-900">{program.tuition_fee.toLocaleString()} RWF</div></div>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white border rounded-xl p-6 sticky top-20">
              <h3 className="font-semibold text-gray-900 mb-4">Apply to this Program</h3>
              {program.deadline && (
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                  <Calendar className="h-4 w-4" /> Deadline: {program.deadline}
                </div>
              )}
              {program.capacity > 0 && program.enrolled >= program.capacity ? (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">This program is at full capacity.</div>
              ) : null}
              {user && user.role === 'student' ? (
                <Link to={`/student/apply/${program.id}`} className="block text-center bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700">
                  Apply Now
                </Link>
              ) : (
                <Link to="/login" className="block text-center bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700">
                  Login to Apply
                </Link>
              )}
              <div className="mt-6 pt-4 border-t">
                <h4 className="text-sm font-medium text-gray-900 mb-2">School Info</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <Link to={`/schools/${program.school_id}`} className="block text-blue-600 hover:underline">{program.school_name}</Link>
                  {program.province && <div className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {program.province}</div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
