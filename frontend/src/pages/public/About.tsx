import { GraduationCap, Target, Eye, Users } from 'lucide-react';

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">About Rwanda TVET Apply</h1>
          <p className="text-blue-100 text-lg max-w-2xl">Transforming how students discover and apply to private TVET schools across Rwanda.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {[
            { icon: Target, title: 'Our Mission', desc: 'To digitize and streamline the application process for private TVET schools, making quality vocational education accessible to every Rwandan student.' },
            { icon: Eye, title: 'Our Vision', desc: 'A Rwanda where every student can easily find, compare, and apply to the best TVET programs that match their skills and aspirations.' },
            { icon: Users, title: 'Who We Serve', desc: 'Students seeking vocational training, private TVET schools looking to reach more students, and education administrators managing the ecosystem.' },
          ].map(item => (
            <div key={item.title} className="bg-white rounded-xl p-6 border shadow-sm">
              <item.icon className="h-10 w-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
              <p className="text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-blue-50 rounded-2xl p-8 lg:p-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why This Platform?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              'Replace manual paper-based application processes',
              'Provide real-time application tracking for students',
              'Improve communication between students and schools',
              'Ensure transparency and fairness in admissions',
              'Enable data-driven decision making for administrators',
              'Create a centralized database of TVET programs',
            ].map(point => (
              <div key={point} className="flex items-start gap-3">
                <GraduationCap className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                <p className="text-gray-700">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
