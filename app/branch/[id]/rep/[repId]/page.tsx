import { getDealershipData, getAllMonths } from "@/lib/data";
import { notFound } from "next/navigation";
import KpiCard from "@/components/KpiCard";
import MonthlyPerformanceChart from "@/components/MonthlyPerformanceChart";
import LeadTable from "@/components/LeadTable";
import { formatINR } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import MonthFilter from "@/components/MonthFilter";

export default async function RepPage({ params, searchParams }: { params: Promise<{ id: string, repId: string }>, searchParams: Promise<{ month?: string }> }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const data = getDealershipData();
  const branch = data.branches.find(b => b.id === resolvedParams.id);
  const rep = data.sales_reps.find(r => r.id === resolvedParams.repId && r.branch_id === resolvedParams.id);

  if (!branch || !rep) {
    notFound();
  }

  const monthFilter = resolvedSearchParams?.month;

  // Filter Data
  let repLeads = data.leads.filter(l => l.assigned_to === rep.id);

  if (monthFilter && monthFilter !== 'All Time') {
    repLeads = repLeads.filter(l => l.created_at.startsWith(monthFilter));
  }

  // KPIs
  const totalLeads = repLeads.length;
  const deliveredLeads = repLeads.filter(l => l.status === 'delivered');
  const deliveredCount = deliveredLeads.length;
  const totalRevenue = deliveredLeads.reduce((sum, l) => sum + l.deal_value, 0);
  const conversionRate = totalLeads ? (deliveredCount / totalLeads) * 100 : 0;
  const avgDealValue = deliveredCount ? totalRevenue / deliveredCount : 0;

  // Compute Avg Response Time
  let totalRespTime = 0;
  let respCount = 0;
  repLeads.forEach(l => {
    const created = new Date(l.created_at).getTime();
    const contactedStatus = l.status_history.find(h => h.status === 'contacted');
    if (contactedStatus) {
      const contacted = new Date(contactedStatus.timestamp).getTime();
      totalRespTime += (contacted - created) / (1000 * 60 * 60); // hours
      respCount++;
    }
  });
  const avgResponseTime = respCount ? totalRespTime / respCount : 0;

  // Monthly Performance Chart Data
  const allMonths = getAllMonths();
  const monthlyData = allMonths.map(m => {
    // leads assigned in this month
    const assigned = data.leads.filter(l => l.assigned_to === rep.id && l.created_at.startsWith(m)).length;
    // leads assigned in this month that were delivered
    const delivered = data.leads.filter(l => l.assigned_to === rep.id && l.created_at.startsWith(m) && l.status === 'delivered').length;

    return {
      month: m,
      assigned,
      delivered
    };
  });

  // Timeline Data
  const timelineEvents = repLeads.flatMap(l =>
    l.status_history.map(h => ({
      leadId: l.id,
      customerName: l.customer_name,
      status: h.status,
      note: h.note,
      timestamp: new Date(h.timestamp)
    }))
  ).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 10);

  const statusLabels: Record<string, string> = {
    new: "New",
    contacted: "Contacted",
    test_drive: "Test Drive",
    negotiation: "Negotiation",
    order_placed: "Order Placed",
    delivered: "Delivered",
    lost: "Lost",
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6 sm:space-y-8">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="text-sm text-slate-500 mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-blue-600 transition-colors">Overview</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href={`/branch/${branch.id}`} className="hover:text-blue-600 transition-colors">{branch.name}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-slate-900 font-medium">{rep.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{rep.name}</h1>
            <span className="bg-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
              {rep.role === 'branch_manager' ? 'Branch Manager' : 'Sales Officer'}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">Joined {new Date(rep.joined).toLocaleDateString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
        <MonthFilter />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <KpiCard title="Total Leads" value={totalLeads} />
        <KpiCard title="Delivered" value={deliveredCount} />
        <KpiCard title="Conv %" value={`${conversionRate.toFixed(1)}%`} />
        <KpiCard title="Total Revenue" value={formatINR(totalRevenue)} />
        <KpiCard title="Avg Deal" value={formatINR(avgDealValue)} />
        <KpiCard title="Avg Response" value={`${avgResponseTime.toFixed(1)}h`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MonthlyPerformanceChart data={monthlyData} />
        </div>

        {/* Recent Activity Timeline */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full flex flex-col max-h-[400px]">
          <div className="p-5 pb-4 bg-white border-b border-slate-50 rounded-t-xl z-10">
            <h3 className="text-lg font-semibold text-slate-900 bg-white">Recent Activity</h3>
          </div>
          <div className="p-5 pt-4 overflow-y-auto flex-1">
            <div className="relative border-l border-slate-200 ml-3 space-y-6">
              {timelineEvents.map((evt, idx) => (
                <div key={idx} className="relative pl-6">
                  <span className="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-white"></span>
                  <p className="text-sm font-medium text-slate-800">
                    {evt.leadId} &middot; {evt.customerName}
                  </p>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Moved to <span className="font-semibold text-slate-900">{statusLabels[evt.status] || evt.status}</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {evt.timestamp.toLocaleDateString('default', { day: 'numeric', month: 'short' })} &middot; {evt.note}
                  </p>
                </div>
              ))}
              {timelineEvents.length === 0 && (
                <p className="text-sm text-slate-500 pl-4 py-4">No recent activity found.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4">
        <h3 className="text-xl font-semibold text-slate-900 mb-4">Lead Pipeline</h3>
        <LeadTable leads={repLeads} />
      </div>
    </div>
  );
}
