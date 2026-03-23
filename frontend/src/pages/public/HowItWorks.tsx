import { Link } from 'react-router-dom';
import { UserPlus, Search, FileText, CheckCircle, School, ClipboardList, ArrowRight } from 'lucide-react';

export default function HowItWorks() {
  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">How It Works</h1>
          <p className="text-blue-100 text-lg">A simple guide to applying for TVET programs online</p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">For Students</h2>
        <div className="space-y-8">
          {[
            { icon: UserPlus, step: 1, title: 'Create Your Account', desc: 'Register with your email, fill in your personal details, and set up your student profile with academic information.' },
            { icon: Search, step: 2, title: 'Browse Schools & Programs', desc: 'Explore approved TVET schools across Rwanda. Filter by province, program type, or search by name. View detailed program information.' },
            { icon: FileText, step: 3, title: 'Submit Your Application', desc: 'Choose a program, upload required documents (transcripts, ID, certificates), write a motivation letter, and submit your application.' },
            { icon: CheckCircle, step: 4, title: 'Track Your Application', desc: 'Receive a unique application number. Monitor your application status (Pending, Under Review, Accepted, Rejected) in real-time.' },
          ].map(item => (
            <div key={item.step} className="flex gap-6 items-start">
              <div className="shrink-0 w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
                <item.icon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-sm font-medium text-blue-600 mb-1">Step {item.step}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <hr className="my-12" />

        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">For Schools</h2>
        <div className="space-y-8">
          {[
            { icon: School, step: 1, title: 'Register Your School', desc: 'Fill out the school registration form with your institution details. Your registration will be reviewed by the platform admin.' },
            { icon: ClipboardList, step: 2, title: 'Get Verified', desc: 'After 24 hours, the admin generates a verification code. Enter the code to complete your school verification and receive a School Code.' },
            { icon: FileText, step: 3, title: 'Add Programs', desc: 'Create and manage your TVET programs with details like duration, capacity, tuition fees, and application deadlines.' },
            { icon: CheckCircle, step: 4, title: 'Review Applications', desc: 'Receive student applications, review their documents, and accept or reject with comments. Track all applications from your dashboard.' },
          ].map(item => (
            <div key={item.step} className="flex gap-6 items-start">
              <div className="shrink-0 w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                <item.icon className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm font-medium text-green-600 mb-1">Step {item.step}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link to="/register" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700">
            Get Started Now <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
