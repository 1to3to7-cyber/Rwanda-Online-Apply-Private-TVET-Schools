import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ReactNode } from 'react';

// Layouts
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import HowItWorks from './pages/public/HowItWorks';
import Schools from './pages/public/Schools';
import SchoolDetail from './pages/public/SchoolDetail';
import Programs from './pages/public/Programs';
import ProgramDetail from './pages/public/ProgramDetail';
import Contact from './pages/public/Contact';
import FAQ from './pages/public/FAQ';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentApplications from './pages/student/Applications';
import Apply from './pages/student/Apply';
import StudentNotifications from './pages/student/Notifications';

// School Admin pages
import SchoolDashboard from './pages/school/Dashboard';
import SchoolProfile from './pages/school/SchoolProfile';
import SchoolPrograms from './pages/school/Programs';
import SchoolApplications from './pages/school/Applications';
import SchoolReports from './pages/school/Reports';

// Platform Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageSchools from './pages/admin/ManageSchools';
import ManagePrograms from './pages/admin/ManagePrograms';
import ManageApplications from './pages/admin/ManageApplications';
import Announcements from './pages/admin/Announcements';
import Analytics from './pages/admin/Analytics';
import Settings from './pages/admin/Settings';

function ProtectedRoute({ children, roles }: { children: ReactNode; roles: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public pages with navbar/footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/schools" element={<Schools />} />
        <Route path="/schools/:id" element={<SchoolDetail />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/programs/:id" element={<ProgramDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
      </Route>

      {/* Auth pages (standalone) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Student Dashboard */}
      <Route element={<ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/student/schools" element={<Schools />} />
        <Route path="/student/programs" element={<Programs />} />
        <Route path="/student/applications" element={<StudentApplications />} />
        <Route path="/student/apply/:programId" element={<Apply />} />
        <Route path="/student/notifications" element={<StudentNotifications />} />
      </Route>

      {/* School Admin Dashboard */}
      <Route element={<ProtectedRoute roles={['school_admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/school/dashboard" element={<SchoolDashboard />} />
        <Route path="/school/profile" element={<SchoolProfile />} />
        <Route path="/school/programs" element={<SchoolPrograms />} />
        <Route path="/school/applications" element={<SchoolApplications />} />
        <Route path="/school/reports" element={<SchoolReports />} />
      </Route>

      {/* Platform Admin Dashboard */}
      <Route element={<ProtectedRoute roles={['platform_admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/schools" element={<ManageSchools />} />
        <Route path="/admin/programs" element={<ManagePrograms />} />
        <Route path="/admin/applications" element={<ManageApplications />} />
        <Route path="/admin/announcements" element={<Announcements />} />
        <Route path="/admin/analytics" element={<Analytics />} />
        <Route path="/admin/settings" element={<Settings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App
