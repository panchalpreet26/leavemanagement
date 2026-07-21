'use client';

import { memo } from 'react';
import { Leave } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatDate, leaveTypeLabel } from '@/lib/utils';
import { CheckCircle, XCircle, Trash2, CalendarDays, Tag, Clock } from 'lucide-react';

interface Props {
  leaves: Leave[];
  isManager?: boolean;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onCancel?: (id: string) => void;
  loadingId?: string;
}

const leaveTypeColor: Record<string, string> = {
  sick: 'bg-rose-50 text-rose-700 border-rose-200',
  casual: 'bg-sky-50 text-sky-700 border-sky-200',
  earned: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  other: 'bg-slate-50 text-slate-700 border-slate-200',
};

function LoadingDot({ light = false }: { light?: boolean }) {
  return <span className={`h-3.5 w-3.5 animate-spin rounded-full border-2 ${light ? 'border-white/40 border-t-white' : 'border-slate-300 border-t-slate-700'}`} />;
}

function LeaveTable({ leaves, isManager, onApprove, onReject, onCancel, loadingId }: Props) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-slate-200 bg-slate-50/95 text-left backdrop-blur">
              {isManager && <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Employee</th>}
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Leave Type</th>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Date Range</th>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Days</th>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Reason</th>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {leaves.map((leave) => (
              <tr key={leave._id} className="transition-colors hover:bg-blue-50/40">
                {isManager && (
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-700 ring-1 ring-slate-200">
                        {leave.employee.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-950">{leave.employee.name}</p>
                        <p className="truncate text-xs text-slate-500">{leave.employee.department}</p>
                      </div>
                    </div>
                  </td>
                )}
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${leaveTypeColor[leave.leaveType] || leaveTypeColor.other}`}>
                    <Tag className="h-3.5 w-3.5" />
                    {leaveTypeLabel[leave.leaveType] || leave.leaveType}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 whitespace-nowrap text-sm font-medium text-slate-700">
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                    <span>{formatDate(leave.startDate)}</span>
                    <span className="text-slate-300">to</span>
                    <span>{formatDate(leave.endDate)}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-slate-100 px-2 text-sm font-semibold text-slate-700">
                    {leave.numberOfDays}
                  </span>
                </td>
                <td className="px-5 py-4"><StatusBadge status={leave.status} /></td>
                <td className="px-5 py-4">
                  <p className="max-w-[240px] truncate text-sm text-slate-600" title={leave.reason}>{leave.reason}</p>
                  {leave.reviewNote && <p className="mt-1 max-w-[240px] truncate text-xs text-blue-600" title={leave.reviewNote}>Note: {leave.reviewNote}</p>}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    {isManager && leave.status === 'pending' && (
                      <>
                        <button onClick={() => onApprove?.(leave._id)} disabled={loadingId === leave._id} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50">
                          {loadingId === leave._id ? <LoadingDot light /> : <CheckCircle className="h-3.5 w-3.5" />}
                          Approve
                        </button>
                        <button onClick={() => onReject?.(leave._id)} disabled={loadingId === leave._id} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50">
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                    {!isManager && ['pending', 'approved'].includes(leave.status) && (
                      <button onClick={() => onCancel?.(leave._id)} disabled={loadingId === leave._id} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50">
                        {loadingId === leave._id ? <LoadingDot /> : <Trash2 className="h-3.5 w-3.5" />}
                        Cancel
                      </button>
                    )}
                    {!(isManager && leave.status === 'pending') && !(!isManager && ['pending', 'approved'].includes(leave.status)) && <span className="text-xs font-medium text-slate-400">No action</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {leaves.map((leave) => (
          <article key={leave._id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                {isManager && <p className="truncate text-sm font-semibold text-slate-950">{leave.employee.name}</p>}
                {isManager && <p className="text-xs text-slate-500">{leave.employee.department}</p>}
                <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${leaveTypeColor[leave.leaveType] || leaveTypeColor.other}`}>
                  <Tag className="h-3.5 w-3.5" />
                  {leaveTypeLabel[leave.leaveType] || leave.leaveType}
                </span>
              </div>
              <StatusBadge status={leave.status} />
            </div>

            <div className="mt-4 grid gap-2 text-sm text-slate-600">
              <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                <span>{formatDate(leave.startDate)} to {formatDate(leave.endDate)}</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>{leave.numberOfDays} day{leave.numberOfDays > 1 ? 's' : ''}</span>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 text-sm text-slate-600">{leave.reason}</p>
            {leave.reviewNote && <p className="mt-2 text-xs font-medium text-blue-600">Note: {leave.reviewNote}</p>}

            <div className="mt-4 flex flex-col gap-2">
              {isManager && leave.status === 'pending' && (
                <>
                  <button onClick={() => onApprove?.(leave._id)} disabled={loadingId === leave._id} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50">
                    {loadingId === leave._id ? <LoadingDot light /> : <CheckCircle className="h-4 w-4" />}
                    Approve
                  </button>
                  <button onClick={() => onReject?.(leave._id)} disabled={loadingId === leave._id} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50">
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </>
              )}
              {!isManager && ['pending', 'approved'].includes(leave.status) && (
                <button onClick={() => onCancel?.(leave._id)} disabled={loadingId === leave._id} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50">
                  {loadingId === leave._id ? <LoadingDot /> : <Trash2 className="h-4 w-4" />}
                  Cancel request
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default memo(LeaveTable);
