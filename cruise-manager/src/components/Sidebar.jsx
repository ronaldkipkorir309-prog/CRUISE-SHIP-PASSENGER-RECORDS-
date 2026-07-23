// src/components/Sidebar.jsx
import React from 'react';
import { 
  LayoutDashboard, Users, Anchor, CalendarDays, 
  BookOpenCheck, CreditCard, Ship, LogOut, ChevronRight 
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom'; // ← import real one in your app

const navigation = [
  { name: 'Dashboard', path: '/admin',          icon: LayoutDashboard },
  { name: 'Bookings',   path: '/admin/bookings', icon: BookOpenCheck },
  { name: 'Passengers', path: '/admin/passengers', icon: Users },
  { name: 'Cabins',     path: '/admin/cabins',   icon: Anchor },
  { name: 'Cruises',    path: '/admin/schedules', icon: CalendarDays },
  { name: 'Payments',   path: '/admin/payments', icon: CreditCard },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // TODO: call your logout function (clear token, redirect, etc.)
    console.log('Logout clicked');
    navigate('/admin/login'); // or '/' depending on your flow
  };

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:border-r lg:border-slate-800 bg-slate-950/80 backdrop-blur-md h-screen">
      {/* Logo / Brand */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600/20 rounded-lg border border-indigo-500/30">
            <Ship className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Cruise<span className="text-indigo-400">Manager</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium">Admin Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 overflow-y-auto">
        <div className="px-3 mb-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Management
        </div>

        <div className="space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/20'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.name}</span>

              {/* Subtle indicator for active item */}
              <ChevronRight
                className={`w-4 h-4 ml-auto transition-opacity ${
                  isActive ? 'opacity-100 text-indigo-400' : 'opacity-0 group-hover:opacity-40'
                }`}
              />
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User section + Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-900/60 border border-slate-800 hover:bg-slate-800/80 transition-colors group">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center relative">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950" />
            </div>

            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-100 truncate">
                Ronald Admin
              </div>
              <div className="text-xs text-slate-500">Super Administrator</div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}