
import React, { useState, useEffect, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Settings as SettingsIcon, 
  Users, 
  Smartphone, 
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  ChevronRight,
  Moon,
  Sun,
  Command,
  HelpCircle
} from 'lucide-react';
import { AppRoute } from './types';

// Lazy load components for code splitting
const Dashboard = React.lazy(() => import('./components/Dashboard'));
const Inbox = React.lazy(() => import('./components/Inbox'));
const Sessions = React.lazy(() => import('./components/Sessions'));
const Contacts = React.lazy(() => import('./components/Contacts'));
const Settings = React.lazy(() => import('./components/Settings'));

const SidebarLink = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/40' 
        : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-900'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
    {active && <ChevronRight size={16} className="ml-auto" />}
  </Link>
);

const Layout = ({ children, darkMode, toggleDarkMode }: { children?: React.ReactNode, darkMode: boolean, toggleDarkMode: () => void }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={`flex h-screen overflow-hidden ${darkMode ? 'dark' : ''}`}>
      {/* Command Palette Modal */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsCommandPaletteOpen(false)}></div>
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800">
              <Command className="text-slate-400" size={20} />
              <input 
                autoFocus
                placeholder="Search chats, contacts, or settings..." 
                className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-white"
              />
              <span className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] text-slate-400 uppercase font-bold">ESC</span>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              <div className="p-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Recent Searches</p>
                <button className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl text-left transition-colors">
                  <MessageSquare size={18} className="text-blue-500" />
                  <span className="text-sm font-medium">Chat with Alex Johnson</span>
                </button>
                <button className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl text-left transition-colors">
                  <Smartphone size={18} className="text-green-500" />
                  <span className="text-sm font-medium">View Session Status</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-950 border-r border-gray-200 dark:border-slate-900 shadow-sm z-20">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <MessageSquare size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight dark:text-white">WA Sender<span className="text-blue-600">API</span></span>
          </div>

          <nav className="space-y-2">
            <SidebarLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" active={isActive('/dashboard')} />
            <SidebarLink to="/inbox" icon={MessageSquare} label="Team Inbox" active={isActive('/inbox')} />
            <SidebarLink to="/sessions" icon={Smartphone} label="Sessions" active={isActive('/sessions')} />
            <SidebarLink to="/contacts" icon={Users} label="Contacts" active={isActive('/contacts')} />
            <SidebarLink to="/settings" icon={SettingsIcon} label="Settings" active={isActive('/settings')} />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-gray-100 dark:border-slate-900">
          <div className="flex items-center gap-3 mb-6">
            <img src="https://picsum.photos/seed/admin/100" className="w-10 h-10 rounded-full border border-gray-200 dark:border-slate-800" alt="Avatar" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate dark:text-white">Admin Team</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">Premium Plan</p>
            </div>
          </div>
          <button className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm font-medium w-full px-2 py-1 transition-colors">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50 dark:bg-slate-950">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-900 flex items-center justify-between px-4 md:px-8 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 text-gray-600 dark:text-slate-400" 
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <button 
              onClick={() => setIsCommandPaletteOpen(true)}
              className="flex items-center gap-3 bg-gray-100 dark:bg-slate-900 text-gray-500 dark:text-slate-400 rounded-xl px-4 py-2 text-sm w-64 lg:w-96 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all"
            >
              <Search size={16} />
              <span>Search everywhere...</span>
              <span className="ml-auto text-[10px] bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded font-bold uppercase">⌘K</span>
            </button>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button 
              onClick={toggleDarkMode}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-all"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="relative p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-900 rounded-full">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-950"></span>
            </button>
            <div className="h-8 w-px bg-gray-200 dark:bg-slate-800 hidden sm:block"></div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              </div>
              <span className="text-xs font-medium text-gray-600 dark:text-slate-400 hidden lg:inline">2 Sessions Live</span>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          {children}
        </div>
      </main>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-slate-950 shadow-xl flex flex-col p-6">
            <div className="flex items-center justify-between mb-8">
               <span className="text-xl font-bold dark:text-white">WA Sender<span className="text-blue-600">API</span></span>
               <button onClick={() => setIsMobileMenuOpen(false)} className="dark:text-white"><X size={24} /></button>
            </div>
            <nav className="space-y-4">
              <SidebarLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" active={isActive('/dashboard')} />
              <SidebarLink to="/inbox" icon={MessageSquare} label="Team Inbox" active={isActive('/inbox')} />
              <SidebarLink to="/sessions" icon={Smartphone} label="Sessions" active={isActive('/sessions')} />
              <SidebarLink to="/contacts" icon={Users} label="Contacts" active={isActive('/contacts')} />
              <SidebarLink to="/settings" icon={SettingsIcon} label="Settings" active={isActive('/settings')} />
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};

// Loading Fallback Component
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-full min-h-[50vh] w-full">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-gray-500 dark:text-slate-400 font-medium animate-pulse">Loading Application...</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  return (
    <Router>
      <Layout darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)}>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<div className="p-8 text-center dark:text-white">Page Coming Soon</div>} />
          </Routes>
        </Suspense>
      </Layout>
    </Router>
  );
};

export default App;
