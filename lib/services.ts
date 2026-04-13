import { Lead, Branch, Target, SalesRep, StatusHistory } from "./interface";
import { formatINR } from "./utils";

export const calculateKPIs = (leads: Lead[]) => {
  const totalLeads = leads.length;
  const deliveredLeads = leads.filter((l) => l.status === "delivered");
  const deliveredCount = deliveredLeads.length;
  const totalRevenue = deliveredLeads.reduce((sum, l) => sum + l.deal_value, 0);
  const conversionRate = totalLeads ? (deliveredCount / totalLeads) * 100 : 0;
  
  return { totalLeads, deliveredCount, totalRevenue, conversionRate };
};

export const getFunnelData = (leads: Lead[]) => {
  const stages = ["new", "contacted", "test_drive", "negotiation", "order_placed", "delivered"];
  const stageLabels = ["New", "Contacted", "Test Drive", "Negotiation", "Order Placed", "Delivered"];
  
  const funnelData = stages.map((stage, idx) => {
    const count = leads.filter((l) => l.status_history.some((h: StatusHistory) => h.status === stage)).length;
    return { stage: stageLabels[idx], count, dropoff: 0, rawStage: stage };
  });

  for (let i = 1; i < funnelData.length; i++) {
    const prevCount = funnelData[i - 1].count;
    const currCount = funnelData[i].count;
    funnelData[i].dropoff = prevCount ? Math.round(((prevCount - currCount) / prevCount) * 100) : 0;
  }
  
  return funnelData;
};

export const getTargetActualData = (branches: Branch[], targets: Target[], leads: Lead[]) => {
  return branches.map((branch) => {
    const branchTargets = targets.filter((t) => t.branch_id === branch.id);
    const targetUnits = branchTargets.reduce((sum, t) => sum + t.target_units, 0);
    const actualUnits = leads.filter((l) => l.branch_id === branch.id && l.status === "delivered").length;
    const gap = targetUnits - actualUnits;
    const percentAchieved = targetUnits ? (actualUnits / targetUnits) * 100 : 0;

    return {
      branchName: branch.name,
      targetUnits,
      actualUnits,
      gap,
      percentAchieved,
      id: branch.id,
    };
  });
};

export const getBranchScorecards = (branches: Branch[], leads: Lead[]) => {
  return branches.map((branch) => {
    const bLeads = leads.filter((l) => l.branch_id === branch.id);
    const bDelivered = bLeads.filter((l) => l.status === "delivered");
    return {
      ...branch,
      leads: bLeads.length,
      delivered: bDelivered.length,
      conversion: bLeads.length ? (bDelivered.length / bLeads.length) * 100 : 0,
      revenue: bDelivered.reduce((sum, l) => sum + l.deal_value, 0),
    };
  });
};

export const getAlertsData = (
  leads: Lead[],
  branches: Branch[],
  reps: SalesRep[],
  targetActualData: { id: string; branchName: string; percentAchieved: number; targetUnits: number; gap: number }[]
) => {
  const referenceDate = new Date("2025-12-31").getTime();

  const coldLeads = leads
    .filter((l) => {
      if (l.status === "delivered" || l.status === "lost") return false;
      const lastActivity = new Date(l.last_activity_at).getTime();
      const daysStale = (referenceDate - lastActivity) / (1000 * 60 * 60 * 24);
      return daysStale > 7;
    })
    .map((l) => {
      const lastActivity = new Date(l.last_activity_at).getTime();
      return {
        ...l,
        daysStale: Math.floor((referenceDate - lastActivity) / (1000 * 60 * 60 * 24)),
      };
    })
    .sort((a, b) => b.daysStale - a.daysStale);

  const topColdLeads = coldLeads.slice(0, 5).map((l) => {
    const branch = branches.find((b) => b.id === l.branch_id)?.name || "";
    const rep = reps.find((r) => r.id === l.assigned_to)?.name || "";
    return {
      id: l.id,
      customerName: l.customer_name,
      branchName: branch,
      repName: rep,
      daysStale: l.daysStale,
    };
  });

  const highValueColdLeads = coldLeads
    .filter((l) => l.deal_value > 3000000)
    .map((l) => ({
      id: l.id,
      customerName: l.customer_name,
      dealValueFormatted: formatINR(l.deal_value),
      daysStale: l.daysStale,
      branchId: l.branch_id,
      repId: l.assigned_to,
    }));

  const behindTargetBranches = targetActualData
    .filter((t) => t.percentAchieved < 80 && t.targetUnits > 0)
    .map((t) => ({
      id: t.id,
      name: t.branchName,
      percentAchieved: t.percentAchieved,
    }));

  return { coldLeadsCount: coldLeads.length, topColdLeads, highValueColdLeads, behindTargetBranches };
};
