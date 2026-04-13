export const REFERENCE_DATE = "2025-12-31";

export const FUNNEL_STAGES = ["new", "contacted", "test_drive", "negotiation", "order_placed", "delivered"];
export const FUNNEL_STAGE_LABELS = ["New", "Contacted", "Test Drive", "Negotiation", "Order Placed", "Delivered"];

export const DONUT_COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#eff6ff', '#1e40af'];

export const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-100 text-blue-800 border-blue-200",
  contacted: "bg-indigo-100 text-indigo-800 border-indigo-200",
  test_drive: "bg-violet-100 text-violet-800 border-violet-200",
  negotiation: "bg-amber-100 text-amber-800 border-amber-200",
  order_placed: "bg-lime-100 text-lime-800 border-lime-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  lost: "bg-rose-100 text-rose-800 border-rose-200",
};

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  test_drive: "Test Drive",
  negotiation: "Negotiation",
  order_placed: "Order Placed",
  delivered: "Delivered",
  lost: "Lost",
};
