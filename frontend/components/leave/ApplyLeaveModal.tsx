'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, CalendarDays, Tag, FileText, Wallet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { getErrorMessage, countLeaveDays } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const schema = z
  .object({
    leaveType: z.enum(['sick', 'casual', 'earned', 'other'], { message: 'Please select a leave type' }),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    reason: z.string().min(5, 'Reason must be at least 5 characters').max(500),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  });

type FormData = z.infer<typeof schema>;

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

const leaveTypes = [
  { value: 'sick', label: 'Sick Leave', classes: 'border-rose-200 bg-rose-50 text-rose-700 ring-rose-200' },
  { value: 'casual', label: 'Casual Leave', classes: 'border-sky-200 bg-sky-50 text-sky-700 ring-sky-200' },
  { value: 'earned', label: 'Earned Leave', classes: 'border-emerald-200 bg-emerald-50 text-emerald-700 ring-emerald-200' },
  { value: 'other', label: 'Other', classes: 'border-slate-200 bg-slate-50 text-slate-700 ring-slate-200' },
];

export default function ApplyLeaveModal({ onClose, onSuccess }: Props) {
  const { user, refreshUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const startDate = useWatch({ control, name: 'startDate' });
  const endDate = useWatch({ control, name: 'endDate' });
  const leaveType = useWatch({ control, name: 'leaveType' });

  const requestedDays = startDate && endDate && new Date(endDate) >= new Date(startDate) ? countLeaveDays(startDate, endDate) : 0;
  const balanceOk = requestedDays === 0 || (user?.leaveBalance ?? 0) >= requestedDays;
  const balanceAfter = (user?.leaveBalance ?? 0) - requestedDays;

  const onSubmit = async (data: FormData) => {
    if (!balanceOk) {
      toast.error(`Insufficient balance. You have ${user?.leaveBalance} day(s) remaining.`);
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/leaves', data);
      toast.success('Leave application submitted successfully.');
      await refreshUser();
      onSuccess();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 shadow-sm transition ' +
    'placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm" onClick={onClose} />

      <div className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-lg bg-white shadow-2xl sm:max-w-xl sm:rounded-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-slate-950">Apply for Leave</h2>
              <p className="text-xs font-medium text-slate-500">Check balance before submitting.</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close modal" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Wallet className="h-4 w-4 text-slate-500" />
              Available balance
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-950">{user?.leaveBalance}</span>
              <span className="text-sm font-medium text-slate-500">days</span>
              {requestedDays > 0 && (
                <>
                  <span className="text-sm text-slate-400">after request</span>
                  <span className={`text-2xl font-bold ${balanceOk ? 'text-emerald-700' : 'text-red-600'}`}>{balanceAfter}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto p-5 sm:p-6">
          <div className="space-y-5">
            <div>
              <label className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <Tag className="h-4 w-4 text-slate-400" />
                Leave Type
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {leaveTypes.map((lt) => (
                  <button
                    key={lt.value}
                    type="button"
                    onClick={() => setValue('leaveType', lt.value as FormData['leaveType'], { shouldValidate: true })}
                    className={`min-h-11 rounded-lg border px-4 text-left text-sm font-bold transition ${
                      leaveType === lt.value ? `${lt.classes} ring-2` : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {lt.label}
                  </button>
                ))}
              </div>
              <input type="hidden" {...register('leaveType')} />
              {errors.leaveType && <p className="mt-2 flex items-center gap-1 text-xs font-medium text-red-600"><AlertTriangle className="h-3.5 w-3.5" />{errors.leaveType.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-800">Start Date</label>
                <input type="date" {...register('startDate')} className={inputClass} />
                {errors.startDate && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.startDate.message}</p>}
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-800">End Date</label>
                <input type="date" {...register('endDate')} className={inputClass} />
                {errors.endDate && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.endDate.message}</p>}
              </div>
            </div>

            {requestedDays > 0 && (
              <div className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm font-semibold ${balanceOk ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
                {balanceOk ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>
                  {balanceOk
                    ? `Requesting ${requestedDays} day${requestedDays > 1 ? 's' : ''}. You will have ${balanceAfter} day${balanceAfter !== 1 ? 's' : ''} remaining.`
                    : `Insufficient balance. Requesting ${requestedDays} days but only ${user?.leaveBalance} available.`}
                </span>
              </div>
            )}

            <div>
              <label className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <FileText className="h-4 w-4 text-slate-400" />
                Reason
              </label>
              <textarea {...register('reason')} rows={4} placeholder="Briefly describe the reason for your leave..." className={`${inputClass} resize-none leading-relaxed`} />
              {errors.reason && <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600"><AlertTriangle className="h-3.5 w-3.5" />{errors.reason.message}</p>}
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="h-11 rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 sm:min-w-28">
              Cancel
            </button>
            <button type="submit" disabled={submitting || !balanceOk} className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50 sm:min-w-40">
              {submitting ? (
                <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Submitting...</span>
              ) : (
                'Submit Application'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

