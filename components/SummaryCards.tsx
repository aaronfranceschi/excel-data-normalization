import type { CompareSummary } from "@/lib/types";

type Props = {
  summary: CompareSummary;
};

export function SummaryCards({ summary }: Props) {
  const cards = [
    {
      label: "Total line items",
      value: summary.totalItems,
      hint: "After normalization",
    },
    {
      label: "Cross-source matches",
      value: summary.matchedGroups,
      hint: "Same item in 2+ sources",
    },
    {
      label: "Under-market deals",
      value: summary.lowestPriceOpportunities,
      hint: "Vs mock benchmark",
    },
    {
      label: "Sources",
      value: summary.sourceCount,
      hint: summary.sources.join(" · ") || "—",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/50"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {c.label}
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {c.value}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.hint}</p>
        </div>
      ))}
    </div>
  );
}
