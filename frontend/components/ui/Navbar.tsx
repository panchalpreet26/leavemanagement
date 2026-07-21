'use client';

import { Bell, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Props {
  title: string;
  subtitle?: string;
}

export default function Navbar({ title, subtitle }: Props) {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const roleColor =
    user?.role === 'manager'
      ? 'bg-violet-100 text-violet-700 border-violet-200'
      : 'bg-emerald-100 text-emerald-700 border-emerald-200';

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
      {/* Left — page title */}
      <div>
        <h1 className="text-lg font-bold text-slate-900 leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5 leading-none">{subtitle}</p>}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 w-52">
          <Search className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent text-sm text-slate-600 placeholder:text-slate-400 focus:outline-none w-full"
          />
        </div>

        {/* Notification bell */}
        <button className="relative h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-slate-100">
          <Bell className="h-4 w-4 text-slate-500" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-indigo-500 rounded-full" />
        </button>

        {/* User chip */}
        <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl pl-1 pr-3 py-1">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">{initials}</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-800 leading-none">{user?.name}</p>
            <p className="text-[10px] text-slate-400 leading-none mt-0.5">{user?.department || 'Team'}</p>
          </div>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${roleColor}`}>
            {user?.role}
          </span>
        </div>
      </div>
    </header>
  );
}
