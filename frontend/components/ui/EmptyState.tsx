'use client';

import { motion } from 'framer-motion';
import { CalendarX2, Plus } from 'lucide-react';

interface Props {
  message?: string;
  subMessage?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  message = 'No Leave Requests',
  subMessage = 'Apply your first leave request.',
  actionLabel = 'Apply Leave',
  onAction,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center sm:py-20">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
        <CalendarX2 className="h-10 w-10" />
      </div>
      <p className="text-xl font-semibold text-slate-950">{message}</p>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{subMessage}</p>
      {onAction && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAction}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {actionLabel}
        </motion.button>
      )}
    </div>
  );
}
