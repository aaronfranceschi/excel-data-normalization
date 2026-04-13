"use client";

import type { ComparisonRow } from "@/lib/types";

type Props = {
  rows: ComparisonRow[];
};

function fmtMoney(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);
}

export function Table({ rows }: Props) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/30 dark:text-slate-400">
        No rows match the current filters.
      </div>
    );
  }

  const sourceKeys = rows[0]?.sourceNamesOrdered ?? [];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-950/80">
              <th className="sticky left-0 z-10 bg-slate-50/95 px-4 py-3 font-semibold text-slate-700 backdrop-blur dark:bg-slate-950/95 dark:text-slate-200">
                Item
              </th>
              <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Brand</th>
              <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Category</th>
              <th className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Year</th>
              {sourceKeys.map((s) => (
                <th
                  key={s}
                  className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200"
                >
                  {s}
                </th>
              ))}
              <th className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                Benchmark
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                Insight
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 transition hover:bg-slate-50/80 dark:border-slate-800/80 dark:hover:bg-slate-800/40"
              >
                <td className="sticky left-0 z-10 bg-white/95 px-4 py-3 font-medium text-slate-900 backdrop-blur dark:bg-slate-900/95 dark:text-slate-50">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{row.item_name}</span>
                    {row.isBestValue && (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200">
                        Best value
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.brand}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{row.category}</td>
                <td className="px-4 py-3 tabular-nums text-slate-600 dark:text-slate-400">
                  {row.model_year ?? "—"}
                </td>
                {sourceKeys.map((s) => {
                  const p = row.sourcePrices[s];
                  const isLow =
                    row.lowestSource === s &&
                    p !== null &&
                    p !== undefined &&
                    row.lowestPrice !== null;
                  return (
                    <td
                      key={s}
                      className={`whitespace-nowrap px-4 py-3 tabular-nums ${
                        isLow
                          ? "bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {fmtMoney(p)}
                    </td>
                  );
                })}
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-600 dark:text-slate-400">
                  {fmtMoney(row.market_price)}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  {row.isUnderMarket ? (
                    <span className="inline-flex rounded-lg bg-amber-100 px-2 py-1 text-xs font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-100">
                      Under market
                      {row.diffVsMarket !== null && (
                        <span className="ml-1 tabular-nums">
                          ({row.diffVsMarket < 0 ? "" : "+"}
                          {fmtMoney(row.diffVsMarket).replace("$", "")})
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
