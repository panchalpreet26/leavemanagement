export default function LoadingSkeleton() {
  return (
    <div className="space-y-3 p-5" aria-label="Loading leave requests">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="grid animate-pulse grid-cols-12 gap-4 rounded-xl border border-slate-100 bg-white p-4">
          <div className="col-span-3 h-4 rounded bg-slate-200" />
          <div className="col-span-3 h-4 rounded bg-slate-100" />
          <div className="col-span-1 h-4 rounded bg-slate-200" />
          <div className="col-span-2 h-4 rounded bg-slate-100" />
          <div className="col-span-3 h-4 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
