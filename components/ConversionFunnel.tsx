'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface FunnelData {
  stage: string;
  count: number;
  dropoff?: number;
}

interface ConversionFunnelProps {
  data: FunnelData[];
}

export default function ConversionFunnel({ data }: ConversionFunnelProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-6">Conversion Funnel</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            barSize={40}
          >
            <XAxis type="number" hide />
            <YAxis 
              dataKey="stage" 
              type="category" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 13, fontWeight: 500 }}
              width={100}
            />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as FunnelData;
                  return (
                    <div className="bg-slate-900 text-white text-xs py-2 px-3 rounded-lg shadow-xl border border-slate-700">
                      <p className="font-semibold mb-1">{data.stage}</p>
                      <p className="text-slate-300">Count: <span className="text-white font-medium">{data.count}</span></p>
                      {data.dropoff !== undefined && (
                        <p className="text-slate-300">Drop-off: <span className="text-white font-medium">{data.dropoff}%</span></p>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => {
                // Determine color based on stage progression (darker to lighter blue)
                // New -> Contacted -> Test Drive -> Negotiation -> Order Placed -> Delivered
                const colors = ['#eff6ff', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb'];
                return <Cell key={`cell-${index}`} fill={colors[index] || '#2563eb'} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
