export default function Loading() {
  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-pulse text-slate-400">
      <div className="flex justify-between items-center bg-slate-100 rounded-lg h-12 w-full p-4 mb-8"></div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-32"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[400px]"></div>
        </div>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[200px]"></div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[400px]"></div>
        </div>
      </div>
    </div>
  );
}
