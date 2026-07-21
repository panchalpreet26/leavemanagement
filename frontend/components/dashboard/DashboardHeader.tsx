'use client';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

interface DashboardHeaderProps {
  name?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function DashboardHeader({
  name,
  eyebrow = 'Employee Dashboard',
  title,
  description = 'Track your leave requests and available leave balance.',
  actionLabel = 'Apply for Leave',
  onAction,
}: DashboardHeaderProps) {
  const firstName = name?.split(' ')[0] || 'there';

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-500">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          {title || `Good Morning, ${firstName}`}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      </div>
      {onAction && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAction}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {actionLabel}
        </motion.button>
      )}
    </motion.section>
  );
}
