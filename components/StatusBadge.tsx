import { cn } from "@/lib/utils";
type Status = "new" | "contacted" | "test_drive" | "negotiation" | "order_placed" | "delivered" | "lost" | string;

export default function StatusBadge({ status }: { status: Status }) {
  const styles: Record<string, string> = {
    new: "bg-blue-100 text-blue-800 border-blue-200",
    contacted: "bg-indigo-100 text-indigo-800 border-indigo-200",
    test_drive: "bg-violet-100 text-violet-800 border-violet-200",
    negotiation: "bg-amber-100 text-amber-800 border-amber-200",
    order_placed: "bg-lime-100 text-lime-800 border-lime-200",
    delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
    lost: "bg-rose-100 text-rose-800 border-rose-200",
  };

  const labels: Record<string, string> = {
    new: "New",
    contacted: "Contacted",
    test_drive: "Test Drive",
    negotiation: "Negotiation",
    order_placed: "Order Placed",
    delivered: "Delivered",
    lost: "Lost",
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border",
      styles[status] || "bg-slate-100 text-slate-800 border-slate-200"
    )}>
      {labels[status] || status}
    </span>
  );
}
