'use client';
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function MonthFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentMonth = searchParams.get('month') || 'All Time';
  const months = ["All Time", "2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"];

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'All Time') {
      params.delete('month');
    } else {
      params.set('month', value);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="month" className="text-sm font-medium text-slate-500">
        Period:
      </label>
      <select
        id="month"
        value={currentMonth}
        onChange={handleChange}
        className="w-40 border border-slate-200 rounded-md py-1.5 px-3 text-sm font-medium text-slate-800 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow"
      >
        {months.map(m => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
    </div>
  );
}
