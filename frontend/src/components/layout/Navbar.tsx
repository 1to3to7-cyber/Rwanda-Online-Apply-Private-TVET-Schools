import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, GraduationCap, Bell, LogOut, User } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'student') return '/student/dashboard';
    if (user.role === 'school_admin') return '/school/dashboard';
    return '/admin/dashboard';
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">Rwanda <span className="text-blue-600">TVET</span> Apply</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-blue-600 text-sm font-medium">Home</Link>
            <Link to="/about" className="text-gray-600 hover:text-blue-600 text-sm font-medium">About</Link>
            <Link to="/how-it-works" className="text-gray-600 hover:text-blue-600 text-sm font-medium">How It Works</Link>
            <Link to="/schools" className="text-gray-600 hover:text-blue-600 text-sm font-medium">Schools</Link>
            <Link to="/programs" className="text-gray-600 hover:text-blue-600 text-sm font-medium">Programs</Link>
            <Link to="/contact" className="text-gray-600 hover:text-blue-600 text-sm font-medium">Contact</Link>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link to={getDashboardLink()} className="flex items-center gap-1 text-sm text-gray-700 hover:text-blue-600">
                  <User className="h-4 w-4" />
                  {user.full_name}
                </Link>
                {user.role === 'student' && (
                  <Link to="/student/notifications" className="text-gray-600 hover:text-blue-600">
                    <Bell className="h-5 w-5" />
                  </Link>
                )}
                <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-blue-600 px-3 py-2">Login</Link>
                <Link to="/register" className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700">Register</Link>
              </>
            )}
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2">
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-white px-4 py-3 space-y-2">
          <Link to="/" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link to="/about" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>About</Link>
          <Link to="/how-it-works" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>How It Works</Link>
          <Link to="/schools" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Schools</Link>
          <Link to="/programs" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Programs</Link>
          <Link to="/contact" className="block py-2 text-gray-600" onClick={() => setMobileOpen(false)}>Contact</Link>
          {user ? (
            <>
              <Link to={getDashboardLink()} className="block py-2 text-blue-600 font-medium" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="block py-2 text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="block py-2 text-blue-600 font-medium" onClick={() => setMobileOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
