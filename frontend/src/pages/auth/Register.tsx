import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { GraduationCap, User, School } from 'lucide-react';

export default function Register() {
  const { registerStudent, registerSchool } = useAuth();
  const navigate = useNavigate();
  const [type, setType] = useState<'student' | 'school' | null>(null);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '', full_name: '', phone: '',
    school_name: '', school_description: '', province: '', district: '', sector: '',
    school_address: '', school_phone: '', school_email: '', school_website: '',
  });

  const update = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));
  const provinces = ['Kigali', 'Eastern', 'Western', 'Northern', 'Southern'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setError('');
    setLoading(true);
    try {
      if (type === 'student') {
        await registerStudent({ email: form.email, password: form.password, full_name: form.full_name, phone: form.phone });
        navigate('/student/dashboard');
      } else {
        await registerSchool(form);
        navigate('/school/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (!type) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <GraduationCap className="h-10 w-10 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Rwanda <span className="text-blue-600">TVET</span></span>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
            <p className="text-gray-500 mt-1">Choose your account type</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <button onClick={() => setType('student')}
              className="bg-white rounded-xl border-2 border-gray-200 hover:border-blue-500 p-8 text-center transition-colors">
              <User className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Student</h3>
              <p className="text-sm text-gray-500">Browse schools, apply to programs, and track your applications</p>
            </button>
            <button onClick={() => setType('school')}
              className="bg-white rounded-xl border-2 border-gray-200 hover:border-green-500 p-8 text-center transition-colors">
              <School className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">School</h3>
              <p className="text-sm text-gray-500">Register your TVET school, manage programs, and review applications</p>
            </button>
          </div>
          <p className="text-center mt-6 text-sm text-gray-500">
            Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <GraduationCap className="h-10 w-10 text-blue-600" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {type === 'student' ? 'Student Registration' : 'School Registration'}
          </h1>
          <button onClick={() => { setType(null); setStep(1); }} className="text-sm text-blue-600 hover:text-blue-700 mt-1">
            Change account type
          </button>
        </div>

        {type === 'school' && (
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2, 3].map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{s}</div>
                {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border p-6">
          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {(type === 'student' || step === 1) && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input type="text" required value={form.full_name} onChange={e => update('full_name', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input type="email" required value={form.email} onChange={e => update('email', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="+250..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                  <input type="password" required value={form.password} onChange={e => update('password', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" minLength={6} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                  <input type="password" required value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
              </>
            )}

            {type === 'school' && step === 2 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">School Name *</label>
                  <input type="text" required value={form.school_name} onChange={e => update('school_name', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea value={form.school_description} onChange={e => update('school_description', e.target.value)} rows={3}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
                    <select value={form.province} onChange={e => update('province', e.target.value)}
                      className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
                      <option value="">Select</option>
                      {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                    <input type="text" value={form.district} onChange={e => update('district', e.target.value)}
                      className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                  </div>
                </div>
              </>
            )}

            {type === 'school' && step === 3 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">School Address</label>
                  <input type="text" value={form.school_address} onChange={e => update('school_address', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">School Phone</label>
                  <input type="tel" value={form.school_phone} onChange={e => update('school_phone', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">School Email</label>
                  <input type="email" value={form.school_email} onChange={e => update('school_email', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                  <input type="url" value={form.school_website} onChange={e => update('school_website', e.target.value)}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://..." />
                </div>
              </>
            )}

            <div className="flex gap-3 pt-2">
              {type === 'school' && step > 1 && (
                <button type="button" onClick={() => setStep(step - 1)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-50">
                  Back
                </button>
              )}
              {type === 'school' && step < 3 ? (
                <button type="button" onClick={() => {
                  if (step === 1 && (!form.full_name || !form.email || !form.password)) { setError('Please fill required fields'); return; }
                  if (step === 2 && !form.school_name) { setError('School name is required'); return; }
                  setError('');
                  setStep(step + 1);
                }} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700">
                  Next
                </button>
              ) : (
                <button type="submit" disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              )}
            </div>
          </form>

          <p className="text-center mt-4 text-sm text-gray-500">
            Already have an account? <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
