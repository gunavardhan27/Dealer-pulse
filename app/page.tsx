import { getDealershipData } from "@/lib/data";
import MonthFilter from "@/components/MonthFilter";
import KpiCard from "@/components/KpiCard";
import TargetActualChart from "@/components/TargetActualChart";
import ConversionFunnel from "@/components/ConversionFunnel";
import AlertPanel from "@/components/AlertPanel";
import { formatINR } from "@/lib/utils";
import { Users, Truck, IndianRupee, PieChart, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function OverviewDashboard({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const data = getDealershipData();
  const monthFilter = resolvedSearchParams?.month;

  // Filter Data
  let filteredLeads = data.leads;
  let filteredTargets = data.targets;
  
  if (monthFilter && monthFilter !== 'All Time') {
    filteredLeads = data.leads.filter(l => l.created_at.startsWith(monthFilter));
    filteredTargets = data.targets.filter(t => t.month === monthFilter);
  }

  // KPIs
  const totalLeads = filteredLeads.length;
  const deliveredLeads = filteredLeads.filter(l => l.status === 'delivered');
  const deliveredCount = deliveredLeads.length;
  const totalRevenue = deliveredLeads.reduce((sum, l) => sum + l.deal_value, 0);
  const conversionRate = totalLeads ? (deliveredCount / totalLeads) * 100 : 0;

  // Target vs Actual Chart Data
  const targetActualData = data.branches.map(branch => {
    // targets for this branch
    const branchTargets = filteredTargets.filter(t => t.branch_id === branch.id);
    const targetUnits = branchTargets.reduce((sum, t) => sum + t.target_units, 0);
    
    // actuals for this branch from filtered leads
    const actualUnits = filteredLeads.filter(l => l.branch_id === branch.id && l.status === 'delivered').length;
    
    const gap = targetUnits - actualUnits;
    const percentAchieved = targetUnits ? (actualUnits / targetUnits) * 100 : 0;

    return {
      branchName: branch.name,
      targetUnits,
      actualUnits,
      gap,
      percentAchieved,
      id: branch.id
    };
  });

  // Funnel Data
  const stages = ['new', 'contacted', 'test_drive', 'negotiation', 'order_placed', 'delivered'];
  const stageLabels = ['New', 'Contacted', 'Test Drive', 'Negotiation', 'Order Placed', 'Delivered'];
  
  const funnelData = stages.map((stage, idx) => {
    const count = filteredLeads.filter(l => l.status_history.some(h => h.status === stage)).length;
    return { stage: stageLabels[idx], count, dropoff: 0, rawStage: stage };
  });

  // Calculate dropoffs
  for (let i = 1; i < funnelData.length; i++) {
    const prevCount = funnelData[i-1].count;
    const currCount = funnelData[i].count;
    funnelData[i].dropoff = prevCount ? Math.round(((prevCount - currCount) / prevCount) * 100) : 0;
  }

  // Branch Scorecards
  const branchScorecards = data.branches.map(branch => {
    const bLeads = filteredLeads.filter(l => l.branch_id === branch.id);
    const bDelivered = bLeads.filter(l => l.status === 'delivered');
    return {
      ...branch,
      leads: bLeads.length,
      delivered: bDelivered.length,
      conversion: bLeads.length ? (bDelivered.length / bLeads.length) * 100 : 0,
      revenue: bDelivered.reduce((sum, l) => sum + l.deal_value, 0)
    };
  });

  // Alerts
  const referenceDate = new Date('2025-12-31').getTime();
  
  const coldLeads = data.leads.filter(l => {
    if (l.status === 'delivered' || l.status === 'lost') return false;
    const lastActivity = new Date(l.last_activity_at).getTime();
    const daysStale = (referenceDate - lastActivity) / (1000 * 60 * 60 * 24);
    return daysStale > 7;
  }).map(l => {
    const lastActivity = new Date(l.last_activity_at).getTime();
    return {
      ...l,
      daysStale: Math.floor((referenceDate - lastActivity) / (1000 * 60 * 60 * 24))
    };
  }).sort((a, b) => b.daysStale - a.daysStale);

  const topColdLeads = coldLeads.slice(0, 5).map(l => {
    const branch = data.branches.find(b => b.id === l.branch_id)?.name || '';
    const rep = data.sales_reps.find(r => r.id === l.assigned_to)?.name || '';
    return {
      id: l.id,
      customerName: l.customer_name,
      branchName: branch,
      repName: rep,
      daysStale: l.daysStale
    };
  });

  const highValueColdLeads = coldLeads.filter(l => l.deal_value > 3000000).map(l => ({
    id: l.id,
    customerName: l.customer_name,
    dealValueFormatted: formatINR(l.deal_value),
    daysStale: l.daysStale,
    branchId: l.branch_id,
    repId: l.assigned_to
  }));

  const behindTargetBranches = targetActualData.filter(t => t.percentAchieved < 80 && t.targetUnits > 0).map(t => ({
    id: t.id,
    name: t.branchName,
    percentAchieved: t.percentAchieved
  }));

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 bg-slate-50/90 backdrop-blur-md z-10 pb-4 pt-2 -mt-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overview Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time group performance and analytics</p>
        </div>
        <MonthFilter />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Leads" value={totalLeads} icon={<Users className="w-5 h-5" />} />
        <KpiCard title="Delivered Units" value={deliveredCount} icon={<Truck className="w-5 h-5" />} />
        <KpiCard title="Total Revenue" value={formatINR(totalRevenue)} icon={<IndianRupee className="w-5 h-5" />} />
        <KpiCard title="Conversion Rate" value={`${conversionRate.toFixed(1)}%`} icon={<PieChart className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <TargetActualChart data={targetActualData} />
          <ConversionFunnel data={funnelData} />
        </div>
        <div className="space-y-6">
          <AlertPanel 
            coldLeadsCount={coldLeads.length}
            topColdLeads={topColdLeads}
            behindTargetBranches={behindTargetBranches}
            highValueColdLeads={highValueColdLeads}
          />

          {/* Mini Branch Scorecards */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 px-2">Branch Scorecards</h3>
            <div className="space-y-3">
              {branchScorecards.map(branch => (
                <Link key={branch.id} href={`/branch/${branch.id}`} className="block group">
                  <div className="p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all bg-slate-50/50 group-hover:bg-blue-50/30">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <p className="font-semibold text-slate-800 text-sm group-hover:text-blue-700 transition-colors">{branch.name}</p>
                        <p className="text-xs text-slate-500">{branch.city}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Leads</p>
                        <p className="text-sm font-medium text-slate-900">{branch.leads}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Delivered</p>
                        <p className="text-sm font-medium text-slate-900">{branch.delivered}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Conv %</p>
                        <p className="text-sm font-medium text-slate-900">{branch.conversion.toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
