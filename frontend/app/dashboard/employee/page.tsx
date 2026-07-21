'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { Wallet, TrendingDown, CalendarCheck, ClipboardList, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Leave, LeaveListResponse } from '@/types';
import { getErrorMessage, leaveTypeLabel } from '@/lib/utils';
import Navbar from '@/components/ui/Navbar';
import FilterBar from '@/components/ui/FilterBar';
import LeaveTable from '@/components/leave/LeaveTable';
import ApplyLeaveModal from '@/components/leave/ApplyLeaveModal';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import InfoAlert from '@/components/ui/InfoAlert';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import StatsCard from '@/components/dashboard/StatsCard';

export default function EmployeeDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [fetchLoading, setFetchLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [loadingId, setLoadingId] = useState('');
  const [filters, setFilters] = useState({ status: '', startDate: '', endDate: '', search: '', page: 1 });

  useEffect(() => {
    if (!authLoading && user && user.role !== 'employee') router.replace('/dashboard/manager');
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  const fetchLeaves = useCallback(async () => {
    setFetchLoading(true);
    try {
      const params: Record<string, string> = { page: String(filters.page), limit: '10' };
      if (filters.status) params.status = filters.status;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const res = await api.get<{ data: LeaveListResponse }>('/leaves', { params });
      setLeaves(res.data.data.leaves);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setFetchLoading(false);
    }
  }, [filters.page, filters.status, filters.startDate, filters.endDate]);

  useEffect(() => {
    if (!authLoading && user?.role === 'employee') queueMicrotask(() => void fetchLeaves());
  }, [fetchLeaves, authLoading, user]);

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'search' ? prev.page : 1 }));
  }, []);

  const handleReset = useCallback(() => setFilters({ status: '', startDate: '', endDate: '', search: '', page: 1 }), []);

  const handleCancel = useCallback(async (id: string) => {
    setLoadingId(id);
    const prev = leaves;
    setLeaves((l) => l.map((r) => (r._id === id ? { ...r, status: 'cancelled' as const } : r)));
    try {
      await api.patch(`/leaves/${id}/cancel`);
      toast.success('Leave cancelled successfully.');
      fetchLeaves();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setLeaves(prev);
    } finally {
      setLoadingId('');
    }
  }, [fetchLeaves, leaves]);

  const visibleLeaves = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    if (!query) return leaves;
    return leaves.filter((leave) => {
      const type = leaveTypeLabel[leave.leaveType] || leave.leaveType;
      return `${type} ${leave.reason} ${leave.status}`.toLowerCase().includes(query);
    });
  }, [filters.search, leaves]);

  const quota = user?.annualLeaveQuota ?? 20;
  const balance = user?.leaveBalance ?? 0;
  const usedDays = quota - balance;
  const pendingCount = useMemo(() => leaves.filter((leave) => leave.status === 'pending').length, [leaves]);

  if (authLoading) return <LoadingSkeleton />;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <DashboardHeader name={user?.name} onAction={() => setShowModal(true)} />

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard label="Remaining Balance" value={balance} helper="Available paid leave days" icon={Wallet} tone="blue" />
          <StatsCard label="Annual Quota" value={quota} helper="Total yearly allocation" icon={CalendarCheck} tone="emerald" />
          <StatsCard label="Days Used" value={usedDays} helper="Consumed this year" icon={TrendingDown} tone="amber" />
          <StatsCard label="Pending Requests" value={pendingCount} helper="Waiting for manager review" icon={Clock3} tone="slate" />
        </section>

        <FilterBar
          status={filters.status}
          startDate={filters.startDate}
          endDate={filters.endDate}
          search={filters.search}
          onChange={handleFilterChange}
          onReset={handleReset}
        />

        <InfoAlert />

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-slate-400" />
              <h2 className="text-xl font-semibold text-slate-950">My Leave Requests</h2>
            </div>
            <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {visibleLeaves.length} shown
            </span>
          </div>

          {fetchLoading ? (
            <LoadingSkeleton />
          ) : visibleLeaves.length === 0 ? (
            <EmptyState onAction={() => setShowModal(true)} />
          ) : (
            <>
              <LeaveTable leaves={visibleLeaves} isManager={false} onCancel={handleCancel} loadingId={loadingId} />
              {!filters.search && <Pagination pagination={pagination} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />}
            </>
          )}
        </section>
      </main>

      {showModal && <ApplyLeaveModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); fetchLeaves(); }} />}
    </div>
  );
}
