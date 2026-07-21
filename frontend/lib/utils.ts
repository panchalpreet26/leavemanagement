import { format, parseISO, differenceInCalendarDays } from 'date-fns';
import { LeaveStatus } from '@/types';

export const formatDate = (date: string) => {
  return format(parseISO(date), 'dd MMM yyyy');
};

export const countLeaveDays = (start: string, end: string): number => {
  return differenceInCalendarDays(parseISO(end), parseISO(start)) + 1;
};

export const statusColors: Record<LeaveStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-600',
};

export const leaveTypeLabel: Record<string, string> = {
  sick: 'Sick Leave',
  casual: 'Casual Leave',
  earned: 'Earned Leave',
  other: 'Other',
};

export const getErrorMessage = (err: unknown): string => {
  if (err && typeof err === 'object' && 'response' in err) {
    const axiosErr = err as { response?: { data?: { message?: string } } };
    return axiosErr.response?.data?.message || 'Something went wrong';
  }
  return 'Something went wrong';
};
