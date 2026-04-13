"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Filters, type FilterState } from "@/components/Filters";
import { Header } from "@/components/Header";
import { SummaryCards } from "@/components/SummaryCards";
import { Table } from "@/components/Table";
import { COMPARE_STORAGE_KEY } from "@/lib/constants";
import type { CompareResult, ComparisonRow } from "@/lib/types";

const defaultFilters: FilterState = {
  search: "",
  category: "",
  brand: "",
  minPrice: "",
  maxPrice: "",
};

function parsePrice(s: string): number | null {
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

function filterRows(rows: ComparisonRow[], f: FilterState): ComparisonRow[] {
  const q = f.search.trim().toLowerCase();
  const minP = parsePrice(f.minPrice);
  const maxP = parsePrice(f.maxPrice);

  return rows.filter((r) => {
    if (q && !r.item_name.toLowerCase().includes(q)) return false;
    if (f.category && r.category !== f.category) return false;
    if (f.brand && r.brand !== f.brand) return false;
    const low = r.lowestPrice;
    if (minP !== null && (low === null || low < minP)) return false;
    if (maxP !== null && (low === null || low > maxP)) return false;
    return true;
  });
}

export default function DashboardPage() {
  const [data, setData] = useState<CompareResult | null>(null);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as CompareResult;
      if (parsed?.summary && Array.isArray(parsed.rows)) setData(parsed);
    } catch {
      sessionStorage.removeItem(COMPARE_STORAGE_KEY);
    }
  }, []);

  const categories = useMemo(() => {
    if (!data) return [] as string[];
    const s = new Set<string>();
    for (const r of data.rows) if (r.category) s.add(r.category);
    return [...s];
  }, [data]);

  const brands = useMemo(() => {
    if (!data) return [] as string[];
    const s = new Set<string>();
    for (const r of data.rows) if (r.brand && r.brand !== "—") s.add(r.brand);
    return [...s];
  }, [data]);

  const filtered = useMemo(
    () => (data ? filterRows(data.rows, filters) : []),
    [data, filters],
  );

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Comparison dashboard
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Unified view of messy spreadsheets: normalized fields, side-by-side source prices,
              and a mock market benchmark for quick “under market” checks.
            </p>
          </div>
          <Link
            href="/upload"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
          >
            New upload
          </Link>
        </div>

        {!data && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-slate-700 dark:text-slate-300">
              No dataset loaded yet. Upload two or three sources to see the dashboard.
            </p>
            <Link
              href="/upload"
              className="mt-4 inline-flex rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Go to upload
            </Link>
          </div>
        )}

        {data && (
          <div className="space-y-8">
            <SummaryCards summary={data.summary} />
            <Filters
              value={filters}
              onChange={setFilters}
              categories={categories}
              brands={brands}
            />
            <Table rows={filtered} />
          </div>
        )}
      </main>
    </div>
  );
}
