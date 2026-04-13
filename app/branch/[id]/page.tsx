import { getDealershipData, getAllMonths } from "@/lib/data";
import { notFound } from "next/navigation";
import KpiCard from "@/components/KpiCard";
import DonutChart from "@/components/DonutChart";
import ConversionFunnel from "@/components/ConversionFunnel";
import MonthlyTrendChart from "@/components/MonthlyTrendChart";
import { formatINR } from "@/lib/utils";
import { Users, Truck, IndianRupee, PieChart, Clock, ChevronRight } from "lucide-react";
import Link from "next/link";
import MonthFilter from "@/components/MonthFilter";

export default async function BranchPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ month?: string }> }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const data = getDealershipData();
  const branch = data.branches.find(b => b.id === resolvedParams.id);
  
  if (!branch) {
    notFound();
  }

  const manager = data.sales_reps.find(r => r.branch_id === branch.id && r.role === 'branch_manager');
  const monthFilter = resolvedSearchParams.month;

  // Filter Data for this branch and month
  let branchLeads = data.leads.filter(l => l.branch_id === branch.id);
  
  if (monthFilter && monthFilter !== 'All Time') {
    branchLeads = branchLeads.filter(l => l.created_at.startsWith(monthFilter));
  }

  // KPIs
  const totalLeads = branchLeads.length;
  const deliveredLeads = branchLeads.filter(l => l.status === 'delivered');
  const deliveredCount = deliveredLeads.length;
  const totalRevenue = deliveredLeads.reduce((sum, l) => sum + l.deal_value, 0);
  const conversionRate = totalLeads ? (deliveredCount / totalLeads) * 100 : 0;

  // Avg Days to Deliver
  const branchDeliveries = data.deliveries.filter(d => deliveredLeads.some(l => l.id === d.lead_id));
  const avgDaysToDeliver = branchDeliveries.length > 0 
    ? branchDeliveries.reduce((sum, d) => sum + d.days_to_deliver, 0) / branchDeliveries.length 
    : 0;

  // Monthly Trend Chart (Target vs Actual across all months, so NO month filter applied here)
  const allMonths = getAllMonths();
  const trendData = allMonths.map(m => {
    const target = data.targets.find(t => t.branch_id === branch.id && t.month === m)?.target_units || 0;
    const actual = data.leads.filter(l => l.branch_id === branch.id && l.status === 'delivered' && l.created_at.startsWith(m)).length;
    return {
      month: m,
      targetUnits: target,
      actualUnits: actual
    };
  });

  // Funnel Data
  const stages = ['new', 'contacted', 'test_drive', 'negotiation', 'order_placed', 'delivered'];
  const stageLabels = ['New', 'Contacted', 'Test Drive', 'Negotiation', 'Order Placed', 'Delivered'];
  
  const funnelData = stages.map((stage, idx) => {
    const count = branchLeads.filter(l => l.status_history.some(h => h.status === stage)).length;
    return { stage: stageLabels[idx], count, dropoff: 0 };
  });

  for (let i = 1; i < funnelData.length; i++) {
    const prevCount = funnelData[i-1].count;
    const currCount = funnelData[i].count;
    funnelData[i].dropoff = prevCount ? Math.round(((prevCount - currCount) / prevCount) * 100) : 0;
  }

  // Lead Source Breakdown
  const sourcesCount: Record<string, number> = {};
  branchLeads.forEach(l => {
    sourcesCount[l.source] = (sourcesCount[l.source] || 0) + 1;
  });
  
  const sourceNames: Record<string, string> = {
    website: 'Website', walk_in: 'Walk In', referral: 'Referral', 
    social_media: 'Social Media', phone_enquiry: 'Phone', auto_expo: 'Auto Expo'
  };

  const donutData = Object.entries(sourcesCount)
    .sort((a,b) => b[1] - a[1]) // Sort descending
    .map(([source, count]) => ({
      name: sourceNames[source] || source,
      value: count
    }));

  // Rep Comparison Table
  const branchReps = data.sales_reps.filter(r => r.branch_id === branch.id);
  const repStats = branchReps.map(rep => {
    const rLeads = branchLeads.filter(l => l.assigned_to === rep.id);
    const rDelivered = rLeads.filter(l => l.status === 'delivered');
    const rRevenue = rDelivered.reduce((sum, l) => sum + l.deal_value, 0);
    const rConv = rLeads.length ? (rDelivered.length / rLeads.length) * 100 : 0;
    
    // Calculate avg response time (hours between lead created_at and first 'contacted')
    let totalRespTime = 0;
    let respCount = 0;
    rLeads.forEach(l => {
      const created = new Date(l.created_at).getTime();
      const contactedStatus = l.status_history.find(h => h.status === 'contacted');
      if (contactedStatus) {
        const contacted = new Date(contactedStatus.timestamp).getTime();
        totalRespTime += (contacted - created) / (1000 * 60 * 60); // hours
        respCount++;
      }
    });
    
    const avgResponseTime = respCount ? totalRespTime / respCount : 0;

    return {
      ...rep,
      leads: rLeads.length,
      delivered: rDelivered.length,
      revenue: rRevenue,
      conversion: rConv,
      avgResponseTime
    };
  }).sort((a, b) => b.delivered - a.delivered); // Default sort by delivered desc

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6 sm:space-y-8">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="text-sm text-slate-500 mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-blue-600 transition-colors">Overview</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-slate-900 font-medium">{branch.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{branch.name}</h1>
          <p className="text-sm text-slate-500 mt-1">{branch.city} • Managed by {manager?.name || 'N/A'}</p>
        </div>
        <MonthFilter />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard title="Total Leads" value={totalLeads} icon={<Users className="w-5 h-5" />} />
        <KpiCard title="Delivered Units" value={deliveredCount} icon={<Truck className="w-5 h-5" />} />
        <KpiCard title="Conversion Rate" value={`${conversionRate.toFixed(1)}%`} icon={<PieChart className="w-5 h-5" />} />
        <KpiCard title="Total Revenue" value={formatINR(totalRevenue)} icon={<IndianRupee className="w-5 h-5" />} />
        <KpiCard title="Avg Delivery" value={`${avgDaysToDeliver.toFixed(1)}d`} icon={<Clock className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTrendChart data={trendData} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <DonutChart data={donutData} title="Lead Source Breakdown" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ConversionFunnel data={funnelData} />
        </div>
        
        {/* Rep Comparison Scorecards Grid style */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-y-auto">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 px-2">Sales Team</h3>
          <div className="space-y-3">
            {repStats.map(rep => (
              <Link key={rep.id} href={`/branch/${branch.id}/rep/${rep.id}`} className="block group">
                <div className="p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all bg-slate-50/50 group-hover:bg-blue-50/30">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm group-hover:text-blue-700 transition-colors flex items-center gap-2">
                        {rep.name}
                        {rep.role === 'branch_manager' && <span className="bg-blue-100 text-blue-800 text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider">Mgr</span>}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Leads</p>
                      <p className="text-sm font-medium text-slate-900">{rep.leads}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Dlvr</p>
                      <p className="text-sm font-medium text-slate-900">{rep.delivered}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Conv %</p>
                      <p className="text-sm font-medium text-slate-900">{rep.conversion.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">Resp.</p>
                      <p className="text-sm font-medium text-slate-900">{rep.avgResponseTime.toFixed(1)}h</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
