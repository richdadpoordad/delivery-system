export default function CustomerDashboardLoading() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] lg:pl-64 p-6">
      <div className="max-w-[1440px] mx-auto space-y-5 animate-pulse">
        <div className="h-10 w-56 rounded-xl bg-slate-200/80" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-white border border-slate-200/80" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-white border border-slate-200/80" />
      </div>
    </div>
  );
}
