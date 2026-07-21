import { LeaveStatus } from '@/types';

const cfg: Record<LeaveStatus, { dot: string; pill: string; label: string }> = {
  pending:   { dot: 'bg-amber-400',   pill: 'bg-amber-50 text-amber-700 border border-amber-200',   label: 'Pending'   },
  approved:  { dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200', label: 'Approved' },
  rejected:  { dot: 'bg-red-500',     pill: 'bg-red-50 text-red-600 border border-red-200',           label: 'Rejected'  },
  cancelled: { dot: 'bg-slate-400',   pill: 'bg-slate-50 text-slate-500 border border-slate-200',     label: 'Cancelled' },
};

export default function StatusBadge({ status }: { status: LeaveStatus }) {
  const { dot, pill, label } = cfg[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot} flex-shrink-0`} />
      {label}
    </span>
  );
}
