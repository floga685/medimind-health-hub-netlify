import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  User,
  FileText,
  Pill,
  MessageSquare,
  QrCode,
  Scan,
  LogOut,
  Stethoscope,
  Heart,
  Menu,
  X,
  Activity,
  ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const patientNav = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/patient/dashboard' },
    { icon: User, label: 'Profile', path: '/patient/profile' },
    { icon: FileText, label: 'Records', path: '/patient/records' },
    { icon: Pill, label: 'Medicines', path: '/patient/medicines' },
    { icon: MessageSquare, label: 'SanjeevOne', path: '/patient/ai-chat' },
    { icon: QrCode, label: 'MediPass', path: '/patient/medipass' },
  ];

  const doctorNav = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/doctor/dashboard' },
    { icon: Scan, label: 'Scan', path: '/doctor/scan' },
    { icon: User, label: 'Profile', path: '/doctor/profile' },
  ];

  const nav = user?.role === 'doctor' ? doctorNav : patientNav;
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A]">
      {/* Sidebar - Desktop */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-[#0F172A]/90 backdrop-blur-xl border-r border-[#1E293B] transition-transform duration-300 md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-[#1E293B]/80">
          <div className="w-10 h-10 rounded-xl gradient-avatar flex items-center justify-center shadow-lg glow-accent">
            {user?.role === 'doctor' ? (
              <Stethoscope className="w-5 h-5 text-white" />
            ) : (
              <Heart className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">MediMind</h1>
            <p className="text-[10px] text-[#94A3B8] font-medium tracking-widest uppercase">
              {user?.role === 'doctor' ? 'Doctor Portal' : 'Health Hub'}
            </p>
          </div>
        </div>

        {/* User mini profile */}
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-[#1E293B]/60 border border-[#1E293B]">
            <div className="w-10 h-10 rounded-full gradient-avatar flex items-center justify-center text-white font-semibold text-sm shadow-md">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.full_name || 'User'}</p>
              <p className="text-xs text-[#94A3B8] capitalize truncate">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 py-2 space-y-1">
          {nav.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active
                    ? 'nav-active'
                    : 'text-[#94A3B8] hover:bg-[#1E293B]/60 hover:text-white'
                }`}
              >
                <item.icon className={`w-5 h-5 transition-all ${active ? 'text-[#818CF8]' : 'group-hover:text-[#818CF8]'}`} />
                <span>{item.label}</span>
                {active && <ChevronRight className="w-4 h-4 ml-auto text-[#818CF8]" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom nav / Sign Out */}
        <div className="absolute bottom-0 left-0 right-0 px-3 py-4 border-t border-[#1E293B]/80">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#94A3B8] hover:bg-[#EF4444]/10 hover:text-[#F87171] transition-all duration-200 w-full"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="md:ml-64 min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#0F172A]/60 backdrop-blur-xl border-b border-[#1E293B]/60 px-4 md:px-8 h-16 flex items-center justify-between md:justify-end">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 rounded-xl hover:bg-[#1E293B] transition-colors"
          >
            <Menu className="w-5 h-5 text-[#94A3B8]" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full gradient-avatar flex items-center justify-center text-white font-semibold text-xs">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span className="text-sm font-medium text-white">
              {user?.full_name || 'User'}
            </span>
          </div>
        </header>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        <main className="p-4 md:p-8">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0F172A]/90 backdrop-blur-xl border-t border-[#1E293B]/60 px-2 py-2">
        <div className="flex items-center justify-around">
          {nav.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all ${
                  active ? 'text-[#818CF8]' : 'text-[#64748B]'
                }`}
              >
                <item.icon className={`w-5 h-5 ${active ? 'text-[#818CF8]' : ''}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
