import Link from "next/link";
import { Header } from "@/components/Header";
import { Upload } from "@/components/Upload";

export default function UploadPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ← Back to dashboard
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Upload sources
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Add two or three spreadsheets (.xlsx / .csv). Each file becomes a named source. We parse
          sheets server-side, map inconsistent headers to a single schema, then merge rows that
          share the same item, brand, and year for side-by-side pricing.
        </p>
        <div className="mt-8">
          <Upload />
        </div>
      </main>
    </div>
  );
}
