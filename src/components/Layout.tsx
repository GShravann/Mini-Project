import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, FileText, ClipboardList, BarChart3, Bell, MessageCircle, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/',           icon: Home,          label: 'Home'    },
  { to: '/blood-report',icon: FileText,     label: 'Reports' },
  { to: '/symptoms',   icon: ClipboardList, label: 'Symptoms'},
  { to: '/results',    icon: BarChart3,     label: 'Results' },
  { to: '/doctors',    icon: Stethoscope,   label: 'Doctors' },
  { to: '/chat',       icon: MessageCircle, label: 'AI Chat' },
];

export default function Layout() {
  const navigate = useNavigate();
  const { user, unreadCount } = useAuth();

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-[#FFF5F8] relative shadow-2xl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold shadow">
              🩺
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight leading-tight">Ova AI</h1>
              <p className="text-[10px] text-white/80 leading-tight">Early Detection, Better Protection</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button
              onClick={() => navigate('/notifications')}
              className="relative w-9 h-9 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-all"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>
            {/* Profile */}
            <button
              onClick={() => navigate('/profile')}
              className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold hover:bg-white/30 transition-all overflow-hidden"
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={18} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border-t border-gray-200 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex justify-around items-center py-1 safe-bottom">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 min-w-[48px] ${
                  isActive
                    ? 'text-[#D63384] bg-pink-50'
                    : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              <Icon size={20} strokeWidth={2} />
              <span className="text-[9px] font-medium leading-tight">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
