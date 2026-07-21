import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Pagination as PaginationType } from '@/types';

interface Props {
  pagination: PaginationType;
  onPageChange: (page: number) => void;
}

export default function Pagination({ pagination, onPageChange }: Props) {
  const { page, pages, total, limit } = pagination;
  if (pages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const left = Math.max(1, page - 2);
  const right = Math.min(pages, page + 2);
  const pageNums = pages <= 5 ? Array.from({ length: pages }, (_, i) => i + 1) : Array.from({ length: right - left + 1 }, (_, i) => left + i);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-center text-sm text-slate-500 sm:text-left">
        Showing <span className="font-semibold text-slate-800">{start}</span>-<span className="font-semibold text-slate-800">{end}</span> of{' '}
        <span className="font-semibold text-slate-800">{total}</span>
      </p>

      <div className="flex items-center justify-center gap-1 overflow-x-auto">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pageNums[0] > 1 && (
          <>
            <button onClick={() => onPageChange(1)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:bg-slate-100">1</button>
            {pageNums[0] > 2 && <span className="px-1 text-sm text-slate-400">...</span>}
          </>
        )}

        {pageNums.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold transition ${
              p === page
                ? 'border border-slate-950 bg-slate-950 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {p}
          </button>
        ))}

        {pageNums[pageNums.length - 1] < pages && (
          <>
            {pageNums[pageNums.length - 1] < pages - 1 && <span className="px-1 text-sm text-slate-400">...</span>}
            <button onClick={() => onPageChange(pages)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:bg-slate-100">{pages}</button>
          </>
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === pages}
          aria-label="Next page"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
