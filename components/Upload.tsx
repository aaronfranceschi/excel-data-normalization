"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { COMPARE_STORAGE_KEY } from "@/lib/constants";
import type { CompareResult, ParsedSource, UnifiedItem } from "@/lib/types";

type UploadProps = {
  /** Load bundled demo CSVs from /samples/ */
  onDemoComplete?: (result: CompareResult) => void;
};

async function runPipeline(files: File[]): Promise<CompareResult> {
  const fd = new FormData();
  for (const f of files) fd.append("files", f);

  const up = await fetch("/api/upload", { method: "POST", body: fd });
  const upJson = await up.json().catch(() => ({}));
  if (!up.ok) {
    throw new Error(typeof upJson?.error === "string" ? upJson.error : "Upload failed.");
  }

  const sources = upJson.sources as ParsedSource[];
  const norm = await fetch("/api/normalize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sources }),
  });
  const normJson = await norm.json().catch(() => ({}));
  if (!norm.ok) {
    throw new Error(
      typeof normJson?.error === "string" ? normJson.error : "Normalize failed.",
    );
  }

  const items = normJson.items as UnifiedItem[];
  const cmp = await fetch("/api/compare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  const cmpJson = await cmp.json().catch(() => ({}));
  if (!cmp.ok) {
    throw new Error(
      typeof cmpJson?.error === "string" ? cmpJson.error : "Compare failed.",
    );
  }

  return cmpJson as CompareResult;
}

export function Upload({ onDemoComplete }: UploadProps) {
  const router = useRouter();
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter(Boolean);
      if (files.length === 0) return;
      setError(null);
      setLoading(true);
      try {
        const result = await runPipeline(files);
        sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(result));
        onDemoComplete?.(result);
        router.push("/");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
    [onDemoComplete, router],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
    },
    [handleFiles],
  );

  const loadDemo = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const names = ["source-a.csv", "source-b.csv", "source-c.csv"];
      const files: File[] = [];
      for (const n of names) {
        const res = await fetch(`/samples/${n}`);
        if (!res.ok) throw new Error(`Could not load demo file ${n}.`);
        const blob = await res.blob();
        files.push(new File([blob], n, { type: blob.type || "text/csv" }));
      }
      const result = await runPipeline(files);
      sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(result));
      onDemoComplete?.(result);
      router.push("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Demo load failed.");
    } finally {
      setLoading(false);
    }
  }, [onDemoComplete, router]);

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`rounded-3xl border-2 border-dashed px-6 py-14 text-center transition ${
          dragOver
            ? "border-indigo-500 bg-indigo-50/80 dark:border-indigo-400 dark:bg-indigo-950/30"
            : "border-slate-300 bg-slate-50/50 dark:border-slate-600 dark:bg-slate-900/40"
        }`}
      >
        <p className="text-base font-medium text-slate-900 dark:text-slate-100">
          Drop 2–3 spreadsheets here
        </p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          .xlsx, .xls, or .csv — each file is treated as a separate source
        </p>
        <label className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-50">
          <input
            type="file"
            accept=".csv,.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            multiple
            className="sr-only"
            disabled={loading}
            onChange={(e) => {
              if (e.target.files?.length) void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          {loading ? "Working…" : "Choose files"}
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => void loadDemo()}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          Load bundled demo data
        </button>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          Samples:{" "}
          <a
            href="/samples/source-a.csv"
            download
            className="text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
          >
            CSV
          </a>
          {" · "}
          <a
            href="/samples/source-a.xlsx"
            download
            className="text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
          >
            Excel
          </a>
        </span>
      </div>

      {error && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
