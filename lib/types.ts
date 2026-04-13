export type Source = "website" | "walk_in" | "referral" | "social_media" | "phone_enquiry" | "auto_expo";
export type Status = "new" | "contacted" | "test_drive" | "negotiation" | "order_placed" | "delivered" | "lost";

export interface Branch {
  id: string;
  name: string;
  city: string;
}

export interface SalesRep {
  id: string;
  name: string;
  branch_id: string;
  role: "branch_manager" | "sales_officer";
  joined: string; // ISO date string
}

export interface StatusHistory {
  status: Status;
  timestamp: string; // ISO date string
  note: string;
}

export interface Lead {
  id: string;
  customer_name: string;
  source: Source;
  model_interested: string;
  status: Status;
  assigned_to: string; // sales_rep id
  branch_id: string;
  created_at: string; // ISO date string
  last_activity_at: string; // ISO date string
  deal_value: number;
  lost_reason: string | null;
  expected_close_date: string; // ISO date string
  status_history: StatusHistory[];
}

export interface Target {
  branch_id: string;
  month: string; // e.g. "2025-06"
  target_units: number;
  target_revenue: number;
}

export interface Delivery {
  lead_id: string;
  order_date: string; // ISO date string
  delivery_date: string; // ISO date string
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
