"use client";

import { useMemo } from "react";

export type FilterState = {
  search: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
};

type Props = {
  value: FilterState;
  onChange: (next: FilterState) => void;
  categories: string[];
  brands: string[];
};

export function Filters({ value, onChange, categories, brands }: Props) {
  const catOptions = useMemo(
    () => ["All", ...categories.sort((a, b) => a.localeCompare(b))],
    [categories],
  );
  const brandOptions = useMemo(
    () => ["All", ...brands.sort((a, b) => a.localeCompare(b))],
    [brands],
  );

  function patch(p: Partial<FilterState>) {
    onChange({ ...value, ...p });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/40">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Filters
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Search</span>
          <input
            type="search"
            value={value.search}
            onChange={(e) => patch({ search: e.target.value })}
            placeholder="Item name…"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-indigo-500/0 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Category</span>
          <select
            value={value.category || "All"}
            onChange={(e) => patch({ category: e.target.value === "All" ? "" : e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {catOptions.map((c) => (
              <option key={c} value={c === "All" ? "All" : c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Brand</span>
          <select
            value={value.brand || "All"}
            onChange={(e) => patch({ brand: e.target.value === "All" ? "" : e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {brandOptions.map((b) => (
              <option key={b} value={b === "All" ? "All" : b}>
                {b}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Min price</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={value.minPrice}
            onChange={(e) => patch({ minPrice: e.target.value })}
            placeholder="0"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Max price</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={value.maxPrice}
            onChange={(e) => patch({ maxPrice: e.target.value })}
            placeholder="Any"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>
      </div>
    </div>
  );
}
