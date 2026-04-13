'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { cn } from "@/lib/utils";

interface TargetActualData {
  branchName: string;
  targetUnits: number;
  actualUnits: number;
  gap: number;
  percentAchieved: number;
}

interface TargetActualChartProps {
  data: TargetActualData[];
}

export default function TargetActualChart({ data }: TargetActualChartProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col">
      <h3 className="text-lg font-semibold text-slate-900 mb-6">Target vs Actual Performance</h3>
      <div className="h-[300px] w-full mb-8">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
            barGap={4}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis 
              dataKey="branchName" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <Tooltip
              cursor={false}
              contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
            <Bar dataKey="targetUnits" name="Target Units" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={32} />
            <Bar dataKey="actualUnits" name="Actual Units" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto mt-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-medium">Branch</th>
              <th className="px-4 py-3 font-medium text-right">Target</th>
              <th className="px-4 py-3 font-medium text-right">Actual</th>
              <th className="px-4 py-3 font-medium text-right">Gap</th>
              <th className="px-4 py-3 font-medium text-right">% Achieved</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.branchName} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                <td className="px-4 py-3 font-medium text-slate-900 max-w-[120px] truncate" title={row.branchName}>{row.branchName}</td>
                <td className="px-4 py-3 text-right text-slate-600">{row.targetUnits}</td>
                <td className="px-4 py-3 text-right text-slate-900 font-medium">{row.actualUnits}</td>
                <td className="px-4 py-3 text-right text-slate-600">{row.gap}</td>
                <td className={cn(
                  "px-4 py-3 text-right font-semibold",
                  row.percentAchieved < 80 ? "text-rose-600" : row.percentAchieved < 100 ? "text-amber-500" : "text-emerald-600"
                )}>
                  {row.percentAchieved.toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
