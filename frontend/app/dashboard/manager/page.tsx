'use client';

import { useEffect, useState, useCallback } from 'react';
import { ClipboardList, ShieldCheck, Users, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Leave, LeaveListResponse, User } from '@/types';
import { getErrorMessage } from '@/lib/utils';
import Navbar from '@/components/ui/Navbar';
import FilterBar from '@/components/ui/FilterBar';
import LeaveTable from '@/components/leave/LeaveTable';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import AnalyticsWidget from '@/components/dashboard/AnalyticsWidget';

export default function ManagerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [fetchLoading, setFetchLoading] = useState(true);
  const [loadingId, setLoadingId] = useState('');
  const [employees, setEmployees] = useState<User[]>([]);
  const [filters, setFilters] = useState({ status: '', startDate: '', endDate: '', employeeId: '', page: 1 });

  const filterKey = `${filters.status}-${filters.startDate}-${filters.endDate}-${filters.employeeId}`;

  useEffect(() => {
    if (!authLoading && user && user.role !== 'manager') router.replace('/dashboard/employee');
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!authLoading && user?.role === 'manager') {
      api.get('/users').then((res) => setEmployees(res.data.data.employees)).catch(() => {});
    }
  }, [authLoading, user]);

  const fetchLeaves = useCallback(async () => {
    setFetchLoading(true);
    try {
      const params: Record<string, string> = { page: String(filters.page), limit: '10' };
      if (filters.status) params.status = filters.status;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.employeeId) params.employeeId = filters.employeeId;

      const res = await api.get<{ data: LeaveListResponse }>('/leaves', { params });
      setLeaves(res.data.data.leaves);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setFetchLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!authLoading && user?.role === 'manager') queueMicrotask(() => void fetchLeaves());
  }, [fetchLeaves, authLoading, user]);

  const handleFilterChange = (key: string, value: string) => setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  const handleReset = () => setFilters({ status: '', startDate: '', endDate: '', employeeId: '', page: 1 });

  const handleReview = async (id: string, status: 'approved' | 'rejected') => {
    setLoadingId(id);
    const previousLeaves = leaves;
    setLeaves((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));

    try {
      await api.patch(`/leaves/${id}/review`, { status });
      toast.success(`Leave ${status}.`);
      fetchLeaves();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setLeaves(previousLeaves);
    } finally {
      setLoadingId('');
    }
  };

  if (authLoading) return <Spinner size="lg" />;

  const pendingCount = leaves.filter((leave) => leave.status === 'pending').length;
  const approvedCount = leaves.filter((leave) => leave.status === 'approved').length;

  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <Navbar />

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10">
        <section className="mb-5 overflow-hidden rounded-lg border border-slate-800 bg-slate-950 text-white shadow-sm">
          <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:p-8">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                Manager dashboard
              </p>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Leave Review Queue</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Review employee requests, monitor team availability, and keep decisions moving.
              </p>
            </div>
            {pagination.total > 0 && (
              <div className="self-end rounded-lg border border-white/10 bg-white/5 px-5 py-4 text-right">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Visible requests</p>
                <p className="mt-1 text-3xl font-bold text-white">{pagination.total}</p>
              </div>
            )}
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            <AnalyticsWidget filterKey={filterKey} />

            <FilterBar status={filters.status} startDate={filters.startDate} endDate={filters.endDate} employeeId={filters.employeeId} employees={employees} isManager onChange={handleFilterChange} onReset={handleReset} />

            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-slate-400" />
                  <h2 className="text-sm font-bold text-slate-900">Employee Leave Requests</h2>
                </div>
                <p className="text-xs font-semibold text-slate-500">Approve or reject pending requests from the queue.</p>
              </div>

              {fetchLoading ? (
                <Spinner />
              ) : leaves.length === 0 ? (
                <EmptyState message="No leave requests match your filters." subMessage="Clear filters or wait for new employee submissions." />
              ) : (
                <>
                  <LeaveTable leaves={leaves} isManager onApprove={(id) => handleReview(id, 'approved')} onReject={(id) => handleReview(id, 'rejected')} loadingId={loadingId} />
                  <Pagination pagination={pagination} onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))} />
                </>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Clock3 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-950">Queue Snapshot</h2>
                  <p className="text-xs font-medium text-slate-500">Current visible records</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-amber-50 p-3 ring-1 ring-amber-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Pending</p>
                  <p className="mt-2 text-2xl font-bold text-slate-950">{pendingCount}</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 ring-1 ring-emerald-200">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Approved</p>
                  <p className="mt-2 text-2xl font-bold text-slate-950">{approvedCount}</p>
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-blue-200">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-950">Team Coverage</h2>
                  <p className="text-xs font-medium text-slate-500">Use filters to inspect a person or period.</p>
                </div>
              </div>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <p>Keep pending requests moving so employees have clear planning visibility.</p>
                <p>Review date ranges before approving overlapping absences.</p>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
