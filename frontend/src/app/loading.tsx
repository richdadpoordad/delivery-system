export default function Loading() {
  return (
    <div className="min-h-screen bg-[#6675A5]" aria-busy="true" aria-live="polite">
      <div className="h-14 border-b border-slate-200 bg-[#6675A5] px-6 flex items-center justify-between">
        <div className="h-5 w-28 rounded bg-slate-200 animate-pulse" />
        <div className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
      </div>
      <div className="max-w-[1440px] mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded bg-slate-200 animate-pulse" />
          <div className="h-4 w-72 rounded bg-slate-100 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#6675A5] border border-slate-200 p-4 space-y-3">
              <div className="h-3 w-20 rounded bg-slate-200 animate-pulse" />
              <div className="h-7 w-24 rounded bg-slate-200 animate-pulse" />
              <div className="h-3 w-28 rounded bg-slate-100 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-72 rounded-2xl bg-[#6675A5] border border-slate-200 animate-pulse" />
          <div className="h-72 rounded-2xl bg-[#6675A5] border border-slate-200 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
