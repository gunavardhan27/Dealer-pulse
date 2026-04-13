'use client';
import { useState } from "react";
import { Lead } from "@/lib/interface";
import StatusBadge from "./StatusBadge";
import { formatINR } from "@/lib/utils";
import { ArrowUpDown } from "lucide-react";

interface LeadTableProps {
  leads: Lead[];
}

type SortField = 'customer_name' | 'model_interested' | 'source' | 'status' | 'deal_value' | 'days_in_pipeline';

export default function LeadTable({ leads }: LeadTableProps) {
  const [sortField, setSortField] = useState<SortField>('customer_name');
  const [sortDesc, setSortDesc] = useState(false);

  const getDaysInPipeline = (lead: Lead) => {
    const created = new Date(lead.created_at).getTime();
    let end = new Date('2025-12-31').getTime(); // Reference date for the data
    if (lead.status === 'delivered' || lead.status === 'lost') {
      end = new Date(lead.last_activity_at).getTime();
    }
    return Math.floor((end - created) / (1000 * 60 * 60 * 24));
  };

  const sortedLeads = [...leads].sort((a, b) => {
    let valA: string | number = '';
    let valB: string | number = '';

    if (sortField === 'customer_name') { valA = a.customer_name; valB = b.customer_name; }
    if (sortField === 'model_interested') { valA = a.model_interested; valB = b.model_interested; }
    if (sortField === 'source') { valA = a.source; valB = b.source; }
    if (sortField === 'status') { valA = a.status; valB = b.status; }
    if (sortField === 'deal_value') { valA = a.deal_value; valB = b.deal_value; }
    if (sortField === 'days_in_pipeline') { valA = getDaysInPipeline(a); valB = getDaysInPipeline(b); }

    let comp = 0;
    if (valA < valB) comp = -1;
    if (valA > valB) comp = 1;
    return sortDesc ? -comp : comp;
  });

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDesc(!sortDesc);
    } else {
      setSortField(field);
      setSortDesc(false);
    }
  };

  const thClass = "px-4 py-3 font-medium cursor-pointer hover:bg-slate-100 transition-colors group";
  
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
            <tr>
              <th className={thClass} onClick={() => toggleSort('customer_name')}>
                <div className="flex items-center gap-1">Customer <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-blue-500" /></div>
              </th>
              <th className={thClass} onClick={() => toggleSort('model_interested')}>
                <div className="flex items-center gap-1">Model <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-blue-500" /></div>
              </th>
              <th className={thClass} onClick={() => toggleSort('source')}>
                <div className="flex items-center gap-1">Source <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-blue-500" /></div>
              </th>
              <th className={thClass} onClick={() => toggleSort('status')}>
                <div className="flex items-center gap-1">Status <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-blue-500" /></div>
              </th>
              <th className={thClass} onClick={() => toggleSort('deal_value')}>
                <div className="flex items-center justify-end gap-1">Deal Value <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-blue-500" /></div>
              </th>
              <th className="px-4 py-3 font-medium text-right text-slate-500 uppercase text-xs">Last Activity</th>
              <th className={thClass} onClick={() => toggleSort('days_in_pipeline')}>
                <div className="flex items-center justify-end gap-1">Days <ArrowUpDown className="w-3 h-3 text-slate-400 group-hover:text-blue-500" /></div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedLeads.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-500 italic">No leads found for this period.</td>
              </tr>
            ) : sortedLeads.map((lead) => (
              <tr key={lead.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                <td className="px-4 py-3 font-medium text-slate-900 max-w-[150px] truncate" title={lead.customer_name}>{lead.customer_name}</td>
                <td className="px-4 py-3 text-slate-700 max-w-[150px] truncate" title={lead.model_interested}>{lead.model_interested}</td>
                <td className="px-4 py-3 text-slate-600 capitalize">{lead.source.replace('_', ' ')}</td>
                <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                <td className="px-4 py-3 text-right font-medium text-slate-800">{formatINR(lead.deal_value)}</td>
                <td className="px-4 py-3 text-right text-slate-500 text-xs">
                  {new Date(lead.last_activity_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right text-slate-600">{getDaysInPipeline(lead)}d</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
