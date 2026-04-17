import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import React, { useState, useEffect, Suspense, lazy } from 'react';
import { jwtDecode } from 'jwt-decode';
import { Toaster, toast } from 'sonner';
import { ShieldAlert, LogOut, LayoutDashboard, Vote as VoteIcon, Bell, User as UserIcon, Activity, Menu, X, Moon, Sun, Megaphone, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Login from './Login';
import Vote from './Vote';
import AdminDashboard from './AdminDashboard';

// Lazy loaded addons
const UserProfile = lazy(() => import('./components/newFeatures/UserProfile'));
const Notifications = lazy(() => import('./components/newFeatures/Notifications'));
const ActivityLogs = lazy(() => import('./components/newFeatures/ActivityLogs'));
const Announcements = lazy(() => import('./components/newFeatures/Announcements'));
const HelpCenter = lazy(() => import('./components/newFeatures/HelpCenter'));
const Footer = lazy(() => import('./components/newFeatures/Footer'));

const NavLinks = ({ isAdmin, closeSidebar, isActive }) => (
  <>
    {isAdmin ? (
      <Link to="/admin" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/admin') ? 'text-white bg-brand-500/20 shadow-inner border border-brand-500/30' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <LayoutDashboard className="w-5 h-5" /> Dashboard
      </Link>
    ) : (
      <Link to="/vote" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/vote') ? 'text-white bg-brand-500/20 shadow-inner border border-brand-500/30' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <VoteIcon className="w-5 h-5" /> Cast Vote
      </Link>
    )}

      <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-700 to-transparent my-2"></div>

      <Link to="/profile" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/profile') ? 'text-brand-300 bg-brand-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <UserIcon className="w-5 h-5" /> Profile
      </Link>
      <Link to="/notifications" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/notifications') ? 'text-brand-300 bg-brand-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <Bell className="w-5 h-5" /> Alerts
      </Link>
      <Link to="/activity" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/activity') ? 'text-brand-300 bg-brand-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <Activity className="w-5 h-5" /> Audit Logs
      </Link>
      <Link to="/announcements" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/announcements') ? 'text-brand-300 bg-brand-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <Megaphone className="w-5 h-5" /> Announcements
      </Link>
      <Link to="/help" onClick={closeSidebar} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${isActive('/help') ? 'text-brand-300 bg-brand-500/10' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
        <HelpCircle className="w-5 h-5" /> Help Center
      </Link>
    </>
  );

// Desktop Sidebar & Mobile Topbar
function AppShell({ isAdmin, handleLogout, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const closeSidebar = () => setIsSidebarOpen(false);



  return (
    <div className={`flex h-screen overflow-hidden ${isDark ? 'dark' : ''}`}>
      {/* Mobile Top Navbar */}
      <nav className="md:hidden fixed top-0 w-full z-50 glass-panel border-b-0 !rounded-none py-3 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-emerald-500 flex items-center justify-center">
            <ShieldAlert className="text-white w-4 h-4" />
          </div>
          <h1 className="text-lg font-bold text-white">Secure IntelliVote</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-300 hover:text-white p-2">
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Sidebar (Desktop & Mobile Drawer) */}
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth >= 768) && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className={`fixed md:relative z-40 w-64 h-full glass-panel !rounded-none border-t-0 border-b-0 border-l-0 border-r border-gray-800 flex flex-col pt-20 md:pt-0 ${isSidebarOpen ? 'left-0' : '-left-64 md:left-0'} transition-all duration-300 ease-in-out`}
          >
            <div className="hidden md:flex items-center gap-3 p-6 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)] shrink-0">
                <ShieldAlert className="text-white w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400 tracking-tight">
                IntelliVote
              </h1>
            </div>

            <div className="flex flex-col gap-2 px-4 flex-1 overflow-y-auto hide-scrollbar">
              <NavLinks isAdmin={isAdmin} closeSidebar={closeSidebar} isActive={isActive} />
            </div>

            <div className="p-4 mt-auto border-t border-gray-800 space-y-2">
              <button
                onClick={() => setIsDark(!isDark)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-400" />}
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-500 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-colors"
              >
                <LogOut className="w-5 h-5" /> Verify Logout
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-transparent pt-20 md:pt-6 px-4 sm:px-8 pb-12 w-full">
        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('is_admin') === 'true');

  const handleLogout = () => {
    setToken(null);
    setIsAdmin(false);
    localStorage.removeItem('token');
    localStorage.removeItem('is_admin');
    toast.info('Successfully logged out.');
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      try {
        jwtDecode(token);
      } catch (_e) {
        setTimeout(() => handleLogout(), 0);
      }
    } else {
      localStorage.removeItem('token');
    }
    localStorage.setItem('is_admin', isAdmin);
  }, [token, isAdmin]);

  return (
    <Router>
    <Toaster theme="dark" position="top-right" className="font-sans" />

    {token ? (
      <AppShell isAdmin={isAdmin} handleLogout={handleLogout}>
        <AnimatePresence mode="wait">
          <Suspense fallback={<div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div></div>}>
            <Routes>
              <Route path="/login" element={<Navigate to={isAdmin ? "/admin" : "/vote"} />} />
              <Route path="/vote" element={!isAdmin ? <Vote /> : <Navigate to="/admin" />} />
              <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/vote" />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/activity" element={<ActivityLogs />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/help" element={<HelpCenter />} />
              <Route path="*" element={<Navigate to={isAdmin ? "/admin" : "/vote"} />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
        <Suspense fallback={null}><Footer /></Suspense>
      </AppShell>
    ) : (
      <div className="min-h-screen flex flex-col relative overflow-hidden">
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 flex flex-col pt-12">
          <Routes>
            <Route path="/login" element={<Login setToken={setToken} setIsAdmin={setIsAdmin} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </main>
        <Suspense fallback={null}><Footer /></Suspense>
      </div>
    )}
    </Router>
  );
}

export default App;
