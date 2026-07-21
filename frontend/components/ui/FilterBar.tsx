'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { User } from '@/types';

interface FilterBarProps {
  status: string;
  startDate: string;
  endDate: string;
  employeeId?: string;
  employees?: User[];
  isManager?: boolean;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}

const base =
  'w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 ' +
  'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ' +
  'hover:border-slate-300 placeholder:text-slate-400';

export default function FilterBar({
  status, startDate, endDate, employeeId, employees, isManager, onChange, onReset,
}: FilterBarProps) {
  const active = [status, startDate, endDate, employeeId].filter(Boolean).length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
      {/* Header row */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Filters</span>
          {active > 0 && (
            <span className="h-5 w-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {active}
            </span>
          )}
        </div>
        {active > 0 && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 font-medium"
          >
            <X className="h-3.5 w-3.5" /> Clear all
          </button>
        )}
      </div>

      {/* Inputs */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</label>
          <select value={status} onChange={(e) => onChange('status', e.target.value)} className={base}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">From Date</label>
          <input type="date" value={startDate} onChange={(e) => onChange('startDate', e.target.value)} className={base} />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">To Date</label>
          <input type="date" value={endDate} onChange={(e) => onChange('endDate', e.target.value)} className={base} />
        </div>

        {isManager && employees && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Employee</label>
            <select value={employeeId} onChange={(e) => onChange('employeeId', e.target.value)} className={base}>
              <option value="">All Employees</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>{e.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
