import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
  { q: 'What is Rwanda TVET Apply?', a: 'Rwanda TVET Apply is a centralized digital platform that allows students to discover private TVET (Technical and Vocational Education and Training) schools, explore their programs, and apply online.' },
  { q: 'Is the platform free to use?', a: 'Yes, the platform is completely free for students. Schools may have their own tuition fees, but using this platform to browse and apply is free.' },
  { q: 'How do I create an account?', a: 'Click the "Register" button on the top right corner, choose "Student" registration, fill in your details, and create your account. You can then complete your profile and start applying.' },
  { q: 'What documents do I need to apply?', a: 'Typically you need your academic transcripts, national ID or passport, and any relevant certificates. Each program may have specific requirements listed on their page.' },
  { q: 'How long does it take to get a response?', a: 'Response times vary by school. You can track your application status in real-time from your dashboard. Most schools respond within 2-4 weeks.' },
  { q: 'Can I apply to multiple programs?', a: 'Yes, you can apply to multiple programs at different schools. Each application is tracked independently with its own application number.' },
  { q: 'How do schools get listed on the platform?', a: 'Schools register on the platform and go through a verification process. The platform admin reviews and approves school registrations to ensure quality.' },
  { q: 'What if my application is rejected?', a: 'If rejected, you will receive a notification with the reason. You can apply to other programs or address the concerns and reapply if allowed.' },
  { q: 'How do I contact a school directly?', a: 'Each school\'s profile page includes their contact information including phone number, email, and address.' },
  { q: 'Is my data secure?', a: 'Yes, we use secure authentication and encryption to protect your personal data. Your documents are stored securely and only accessible to you and the schools you apply to.' },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div>
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
          <p className="text-blue-100 text-lg">Find answers to common questions about the platform.</p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white border rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="font-medium text-gray-900 pr-4">{faq.q}</span>
                {open === i ? <ChevronUp className="h-5 w-5 text-gray-400 shrink-0" /> : <ChevronDown className="h-5 w-5 text-gray-400 shrink-0" />}
              </button>
              {open === i && (
                <div className="px-5 pb-5 text-gray-600 leading-relaxed border-t pt-4">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
