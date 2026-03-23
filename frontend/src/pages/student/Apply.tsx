import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { ArrowLeft, Upload } from 'lucide-react';

interface Doc { id: number; name: string; file_type: string; file_size: number }
interface ProgramData { id: number; name: string; school_name: string; description: string; requirements: string }

export default function Apply() {
  const { programId } = useParams();
  const navigate = useNavigate();
  const [program, setProgram] = useState<ProgramData | null>(null);
  const [step, setStep] = useState(1);
  const [motivation, setMotivation] = useState('');
  const [docs, setDocs] = useState<Doc[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/api/programs/${programId}`).then(setProgram).catch(() => {});
    api.get('/api/students/documents').then(setDocs).catch(() => {});
  }, [programId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const doc = await api.upload('/api/students/documents', file);
      setDocs(prev => [...prev, doc]);
      setSelectedDocs(prev => [...prev, doc.id]);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed');
    }
    e.target.value = '';
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await api.post('/api/students/applications', {
        program_id: Number(programId),
        motivation_letter: motivation,
        document_ids: selectedDocs,
      });
      navigate('/student/applications');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (!program) return <div className="text-center py-8 text-gray-500">Loading program...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <Link to={`/programs/${programId}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Program
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">Apply to {program.name}</h1>
      <p className="text-gray-500 mb-6">{program.school_name}</p>

      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{s}</div>
            {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`} />}
          </div>
        ))}
        <div className="ml-4 text-sm text-gray-500">
          {step === 1 ? 'Review Program' : step === 2 ? 'Documents & Motivation' : 'Confirm & Submit'}
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

      <div className="bg-white rounded-xl border p-6">
        {step === 1 && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-4">Program Details</h2>
            <p className="text-gray-600 mb-4">{program.description || 'No description available.'}</p>
            {program.requirements && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h3 className="text-sm font-medium text-yellow-800 mb-1">Requirements</h3>
                <p className="text-sm text-yellow-700">{program.requirements}</p>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-4">Documents & Motivation</h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Documents</label>
              <label className="flex items-center gap-2 justify-center p-4 border-2 border-dashed rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 text-sm text-gray-600">
                <Upload className="h-4 w-4" /> Upload a document (PDF, DOC, JPG)
                <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
              </label>
              {docs.length > 0 && (
                <div className="mt-3 space-y-2">
                  {docs.map(doc => (
                    <label key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                      <input type="checkbox" checked={selectedDocs.includes(doc.id)}
                        onChange={e => {
                          if (e.target.checked) setSelectedDocs(prev => [...prev, doc.id]);
                          else setSelectedDocs(prev => prev.filter(id => id !== doc.id));
                        }}
                        className="rounded border-gray-300" />
                      <span className="text-sm text-gray-900 truncate flex-1">{doc.name}</span>
                      <span className="text-xs text-gray-500">{(doc.file_size / 1024).toFixed(1)} KB</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Motivation Letter</label>
              <textarea value={motivation} onChange={e => setMotivation(e.target.value)} rows={6}
                placeholder="Explain why you want to join this program..."
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="font-semibold text-gray-900 mb-4">Review & Submit</h2>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Program</p>
                <p className="font-medium text-gray-900">{program.name}</p>
                <p className="text-sm text-gray-600">{program.school_name}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Attached Documents</p>
                <p className="font-medium text-gray-900">{selectedDocs.length} document(s)</p>
              </div>
              {motivation && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500">Motivation Letter</p>
                  <p className="text-sm text-gray-700 line-clamp-3">{motivation}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-6 pt-4 border-t">
          {step > 1 && (
            <button onClick={() => setStep(step - 1)}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg font-semibold hover:bg-gray-50">
              Back
            </button>
          )}
          {step < 3 ? (
            <button onClick={() => setStep(step + 1)}
              className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700">
              Next
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50">
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
