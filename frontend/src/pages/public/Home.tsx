import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { GraduationCap, Search, School, BookOpen, Users, FileText, ArrowRight, CheckCircle } from 'lucide-react';

export default function Home() {
  const [stats, setStats] = useState({ approved_schools: 0, active_programs: 0, registered_students: 0, total_applications: 0 });

  useEffect(() => {
    api.get('/api/stats').then(setStats).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
              Discover & Apply to Private TVET Schools in Rwanda
            </h1>
            <p className="text-lg text-blue-100 mb-8 leading-relaxed">
              Your centralized platform for exploring vocational and technical education programs. 
              Browse schools, compare programs, and apply online — all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/schools" className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                <Search className="h-5 w-5" /> Browse Schools
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-400 border border-blue-400 transition-colors">
                <GraduationCap className="h-5 w-5" /> Apply Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: School, label: 'Approved Schools', value: stats.approved_schools, color: 'text-blue-600 bg-blue-50' },
              { icon: BookOpen, label: 'Active Programs', value: stats.active_programs, color: 'text-green-600 bg-green-50' },
              { icon: Users, label: 'Registered Students', value: stats.registered_students, color: 'text-purple-600 bg-purple-50' },
              { icon: FileText, label: 'Applications', value: stats.total_applications, color: 'text-orange-600 bg-orange-50' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className={`inline-flex p-3 rounded-xl ${stat.color} mb-3`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">How It Works</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Simple steps to apply to your dream TVET school</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Create Account', desc: 'Register as a student and complete your profile' },
              { step: '2', title: 'Browse Schools', desc: 'Explore approved TVET schools and their programs' },
              { step: '3', title: 'Submit Application', desc: 'Apply to your preferred programs with required documents' },
              { step: '4', title: 'Track Status', desc: 'Monitor your application status and receive updates' },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Why Choose Our Platform?</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Transparent Admissions', desc: 'Track your application status in real-time. No more uncertainty about your application.' },
              { title: 'All Schools in One Place', desc: 'Browse and compare all approved private TVET schools and programs from a single platform.' },
              { title: 'Easy Online Application', desc: 'No more paper forms. Apply to multiple programs with a simple multi-step online form.' },
            ].map(feature => (
              <div key={feature.title} className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <CheckCircle className="h-8 w-8 text-green-500 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2 text-lg">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Your TVET Journey?</h2>
          <p className="text-blue-100 mb-8 text-lg">Join thousands of students who have found their path through our platform.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50">
              Get Started <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/schools" className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-400 border border-blue-400">
              Browse Schools
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
