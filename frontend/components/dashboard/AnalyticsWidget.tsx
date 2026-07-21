'use client';

import { useEffect, useState, memo } from 'react';
import { Users, Clock, CheckCircle2, UserCheck } from 'lucide-react';
import api from '@/lib/api';
import { DashboardStats } from '@/types';
import StatsCard from './StatsCard';

function AnalyticsWidget({ filterKey }: { filterKey: string }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await api.get('/dashboard');
        if (!cancelled) setStats(res.data.data);
      } catch { /* silent */ }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [filterKey]);

  if (loading) {
    return (
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 h-28 animate-pulse">
            <div className="h-3 w-24 bg-slate-200 rounded mb-3" />
            <div className="h-8 w-16 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      <StatsCard
        label="Total Employees"
        value={stats.totalEmployees}
        icon={Users}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
        borderColor="border-blue-500"
        sub="Active staff"
      />
      <StatsCard
        label="Pending Requests"
        value={stats.pendingRequests}
        icon={Clock}
        iconBg="bg-amber-50"
        iconColor="text-amber-600"
        borderColor="border-amber-500"
        sub="Awaiting review"
      />
      <StatsCard
        label="Approved This Month"
        value={stats.approvedThisMonth}
        icon={CheckCircle2}
        iconBg="bg-emerald-50"
        iconColor="text-emerald-600"
        borderColor="border-emerald-500"
        sub="Current month"
      />
      <StatsCard
        label="On Leave Today"
        value={stats.onLeaveToday}
        icon={UserCheck}
        iconBg="bg-violet-50"
        iconColor="text-violet-600"
        borderColor="border-violet-500"
        sub="Currently away"
      />
    </div>
  );
}

export default memo(AnalyticsWidget);
