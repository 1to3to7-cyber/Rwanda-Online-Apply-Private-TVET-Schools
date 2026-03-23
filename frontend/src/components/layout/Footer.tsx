import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="h-7 w-7 text-blue-400" />
              <span className="text-lg font-bold text-white">Rwanda TVET Apply</span>
            </div>
            <p className="text-sm text-gray-400">Centralized digital platform for discovering private TVET schools and applying online in Rwanda.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <Link to="/about" className="block hover:text-blue-400">About Us</Link>
              <Link to="/how-it-works" className="block hover:text-blue-400">How It Works</Link>
              <Link to="/schools" className="block hover:text-blue-400">Browse Schools</Link>
              <Link to="/programs" className="block hover:text-blue-400">Browse Programs</Link>
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Support</h4>
            <div className="space-y-2 text-sm">
              <Link to="/faq" className="block hover:text-blue-400">FAQ</Link>
              <Link to="/contact" className="block hover:text-blue-400">Contact Us</Link>
              <Link to="/login" className="block hover:text-blue-400">Login</Link>
              <Link to="/register" className="block hover:text-blue-400">Register</Link>
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Contact</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <p>Kigali, Rwanda</p>
              <p>info@rwandatvet.rw</p>
              <p>+250 780 000 000</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Rwanda Online Apply. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
