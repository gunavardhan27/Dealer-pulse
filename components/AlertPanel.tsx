import { AlertCircle, TrendingDown, Clock } from "lucide-react";
import Link from "next/link";

interface ColdLead {
  id: string;
  customerName: string;
  branchName: string;
  repName: string;
  daysStale: number;
}

interface BehindTargetBranch {
  id: string;
  name: string;
  percentAchieved: number;
}

interface HighValueColdLead {
  id: string;
  customerName: string;
  dealValueFormatted: string;
  daysStale: number;
  branchId: string;
  repId: string;
}

interface AlertPanelProps {
  coldLeadsCount: number;
  topColdLeads: ColdLead[];
  behindTargetBranches: BehindTargetBranch[];
  highValueColdLeads: HighValueColdLead[];
}

export default function AlertPanel({ coldLeadsCount, topColdLeads, behindTargetBranches, highValueColdLeads }: AlertPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-rose-100 shadow-sm overflow-hidden">
      <div className="bg-rose-50/50 border-b border-rose-100 p-4 pb-3">
        <h3 className="text-lg font-semibold text-rose-900 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          Needs Attention
        </h3>
      </div>
      
      <div className="p-4 space-y-6">
        {/* Urgent High Value Leads */}
        {highValueColdLeads.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
              High-Value Leads Going Cold
            </h4>
            <ul className="space-y-2">
              {highValueColdLeads.map(lead => (
                <li key={lead.id} className="text-sm p-3 bg-amber-50/50 border border-amber-100 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-800">{lead.customerName} <span className="font-semibold text-amber-700">({lead.dealValueFormatted})</span></p>
                    <p className="text-slate-500 text-xs mt-0.5">Not contacted in {lead.daysStale} days</p>
                  </div>
                  <Link href={`/branch/${lead.branchId}/rep/${lead.repId}`} className="text-blue-600 hover:text-blue-800 font-medium text-xs">
                    View
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Branches Behind Target */}
        {behindTargetBranches.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-500" />
              Branches Below Target (&lt;80%)
            </h4>
            <div className="flex flex-wrap gap-2">
              {behindTargetBranches.map(branch => (
                <Link key={branch.id} href={`/branch/${branch.id}`}>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-50 text-rose-700 text-xs font-medium border border-rose-100 hover:bg-rose-100 transition-colors">
                    {branch.name}
                    <span className="bg-rose-200 text-rose-800 px-1.5 py-0.5 rounded text-[10px]">{branch.percentAchieved.toFixed(0)}%</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Cold Leads */}
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            General Cold Leads ({coldLeadsCount} total)
          </h4>
          <p className="text-xs text-slate-500 mb-3">Leads unchanged for 7+ days.</p>
          <div className="space-y-2">
            {topColdLeads.map(lead => (
              <div key={lead.id} className="text-sm p-2 flex justify-between items-center border-b border-slate-100 last:border-0">
                <div>
                  <p className="font-medium text-slate-700">{lead.customerName}</p>
                  <p className="text-slate-500 text-xs">{lead.branchName} • {lead.repName}</p>
                </div>
                <span className="text-rose-600 font-medium text-xs bg-rose-50 px-2 py-1 rounded">
                  {lead.daysStale}d stale
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
