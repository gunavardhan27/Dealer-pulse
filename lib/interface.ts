import { LeadSource, LeadStatus, SalesRole } from "./enum";

export interface Branch {
  id: string;
  name: string;
  city: string;
}

export interface SalesRep {
  id: string;
  name: string;
  branch_id: string;
  role: SalesRole | string;
  joined: string;
}

export interface StatusHistory {
  status: LeadStatus | string;
  timestamp: string;
  note: string;
}

export interface Lead {
  id: string;
  customer_name: string;
  source: LeadSource | string;
  model_interested: string;
  status: LeadStatus | string;
  assigned_to: string;
  branch_id: string;
  created_at: string;
  last_activity_at: string;
  deal_value: number;
  lost_reason: string | null;
  expected_close_date: string;
  status_history: StatusHistory[];
}

export interface Target {
  branch_id: string;
  month: string;
  target_units: number;
  target_revenue: number;
}

export interface Delivery {
  lead_id: string;
  order_date: string;
  delivery_date: string;
  days_to_deliver: number;
  delay_reason: string | null;
}

export interface DealershipData {
  branches: Branch[];
  sales_reps: SalesRep[];
  leads: Lead[];
  targets: Target[];
  deliveries: Delivery[];
}

export interface TargetActualData {
  branchName: string;
  targetUnits: number;
  actualUnits: number;
  gap: number;
  percentAchieved: number;
  id: string;
}
