import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
          <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
            CP
          </span>
          <span className="tracking-tight">ComparePad</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/"
            className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            Dashboard
          </Link>
          <Link
            href="/upload"
            className="rounded-full bg-indigo-600 px-3 py-1.5 font-medium text-white shadow-sm transition hover:bg-indigo-500"
          >
            Upload
          </Link>
        </nav>
      </div>
    </header>
  );
}
