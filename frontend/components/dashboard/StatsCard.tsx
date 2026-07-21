import { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: number | string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  borderColor: string;
  sub?: string;
}

export default function StatsCard({ label, value, icon: Icon, iconBg, iconColor, borderColor, sub }: Props) {
  return (
    <div className={`bg-white rounded-2xl border-l-4 ${borderColor} p-5 shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{label}</p>
          <p className="text-3xl font-extrabold text-slate-900 leading-none">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1.5">{sub}</p>}
        </div>
        <div className={`${iconBg} h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 ml-3`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}
