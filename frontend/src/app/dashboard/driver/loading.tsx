export default function Loading() {
  return (
    <div className="min-h-screen bg-[#6675A5] p-6">
      <div className="max-w-[1200px] mx-auto space-y-4 animate-pulse">
        <div className="h-8 w-48 rounded bg-slate-200" />
        <div className="h-4 w-72 rounded bg-slate-100" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {Array.from({length:6}).map((_,i)=>(<div key={i} className="h-28 rounded-2xl bg-[#6675A5] border border-slate-200" />))}
        </div>
        <div className="h-64 rounded-2xl bg-[#6675A5] border border-slate-200" />
      </div>
    </div>
  );
}
