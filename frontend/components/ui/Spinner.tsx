export default function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-9 w-9 border-3',
    lg: 'h-14 w-14 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-slate-200 border-t-slate-950`}
        style={{ borderWidth: size === 'lg' ? 4 : size === 'md' ? 3 : 2 }}
      />
      {size !== 'sm' && <p className="animate-pulse text-sm font-medium text-slate-400">Loading...</p>}
    </div>
  );
}
