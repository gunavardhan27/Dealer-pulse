# DealerPulse — Product Decisions

## What I built and why
DealerPulse is a real-time dealership performance dashboard designed for a Toyota dealership group's CEO and branch managers. The app provides three levels of drill-down context: global overview, branch-level specifics, and individual rep performance. It highlights bottlenecks such as leads sitting stale, reps missing targets, and conversion drop-offs. Built with Next.js 14, Tailwind CSS, and Recharts, it emphasizes a clean, minimal "modern SaaS" aesthetic inspired by products like Linear and Vercel.

## Key product decisions
- **Client-side JSON over API**: Because the dataset is small (~600KB) and strictly read-only for analytical purposes, reading directly via Server Components ensures blazing fast hydration without complex network boilerplate.
- **Library Selection**: Chose `recharts` for maximum control over tooltips and layout. `lucide-react` was used for lightweight, consistent SVG icon sets.
- **Deep Drill-down vs Shallow dashboards**: Modeled to exactly match real-world workflows: The CEO spots a branch lagging -> clicks branch -> sees a specific rep lagging -> clicks rep -> analyzes the rep's lead pipeline to find cold high-value leads.
- **Aesthetics & Performance**: Eliminated dark mode to stick strictly to the crisp light mode white/slate aesthetic required. Implemented URL-based state `?month=X` instead of React state for the global filter, keeping server components functional, cacheable, and reducing client JS.
- **Generic Loading state**: Built a fast skeleton UI (`app/loading.tsx`) to immediately tell the user content is rendering when navigating through deeper nested views.

## Interesting patterns in the data
- 56% of all leads are lost — the biggest story in the dataset, visualized starkly in the conversion funnels.
- Most lost leads never progressed past "new" — suggesting a critical first-response problem, not an issue with the actual test drives or negotiations.
- Branches miss targets mostly due to lead leakage in the early stages ("Contacted" phase).
- High value models like Vellfire and Camry occasionally sit fully stale for >7 days, costing huge potential revenue.

## What I'd build next
- **Export capabilities**: The ability to export a specific subset (e.g. "Cold Leads in Branch X") to a CSV or automated PDF email report for branch managers.
- **Real-time Notifications**: SMS/email alert integration for when a lead worth >₹30L goes stale beyond 48 hours.
- **Trend Annotations**: Adding visible M-o-M growth arrows directly onto the Sparklines and Monthly Performance charts for faster context.
- **User Authentication**: Integrating NextAuth to restrict views so reps only see their dashboard, managers see their branch, and CEO sees everything.
