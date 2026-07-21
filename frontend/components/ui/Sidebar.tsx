'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: string[];
  badge?: number;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard/employee', icon: LayoutDashboard, roles: ['employee'] },
  { label: 'My Leaves', href: '/dashboard/employee', icon: CalendarDays, roles: ['employee'] },
  { label: 'Dashboard', href: '/dashboard/manager', icon: LayoutDashboard, roles: ['manager'] },
  { label: 'Leave Requests', href: '/dashboard/manager', icon: CalendarDays, roles: ['manager'] },
  { label: 'Team', href: '/dashboard/manager', icon: Users, roles: ['manager'] },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const filtered = navItems.filter((n) => n.roles.includes(user?.role ?? ''));
  // deduplicate by href for display
  const unique = filtered.filter((v, i, arr) => arr.findIndex((x) => x.href === v.href && x.label === v.label) === i);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <aside
      className={`relative flex flex-col bg-slate-900 text-white transition-all duration-300 ease-in-out flex-shrink-0
        ${collapsed ? 'w-[72px]' : 'w-64'}`}
      style={{ minHeight: '100vh' }}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-5 h-16 border-b border-slate-800 flex-shrink-0 ${collapsed ? 'justify-center px-0' : ''}`}>
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg">
          <Sparkles className="h-4.5 w-4.5 text-white h-[18px] w-[18px]" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-white text-base leading-none">LeaveFlow</p>
            <p className="text-[11px] text-slate-400 leading-none mt-0.5 capitalize">
              {user?.role} Portal
            </p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 mb-3">
            Navigation
          </p>
        )}
        {unique.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-[18px] w-[18px] flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-slate-800 p-3 space-y-1">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-800/60">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex justify-center py-1">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center">
              <span className="text-white text-xs font-bold">{initials}</span>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400
            hover:text-red-400 hover:bg-slate-800 text-sm font-medium
            ${collapsed ? 'justify-center' : ''}
          `}
          title={collapsed ? 'Sign out' : undefined}
        >
          <LogOut className="h-[18px] w-[18px] flex-shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 h-6 w-6 bg-slate-700 hover:bg-slate-600 rounded-full
          flex items-center justify-center shadow-md border border-slate-600 z-10"
      >
        {collapsed
          ? <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
          : <ChevronLeft className="h-3.5 w-3.5 text-slate-300" />
        }
      </button>
    </aside>
  );
}
