import { Info } from 'lucide-react';

interface InfoAlertProps {
  title?: string;
  message?: string;
}

export default function InfoAlert({
  title = 'Balance Guide',
  message = 'Your leave balance updates after approved or cancelled requests. Review your selected dates before applying for leave.',
}: InfoAlertProps) {
  return (
    <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
      <div className="flex gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm ring-1 ring-blue-200">
          <Info className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">{message}</p>
        </div>
      </div>
    </section>
  );
}
