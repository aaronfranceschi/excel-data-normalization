# ComparePad

A **generic, SaaS-style demo** built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**. Upload multiple messy spreadsheets, normalize inconsistent headers into one schema, merge rows that describe the same item, and review a comparison dashboard with side-by-side source prices and a **mock market benchmark** (no external API calls).

Designed to run on **Vercel’s free tier**: serverless API routes only, no background workers, no long-lived processes.

## Local setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Upload** to add files, or **Load bundled demo data** to pull the sample CSVs from `public/samples/`.

### Regenerate sample `.xlsx` files (optional)

CSV samples are committed as-is. To rebuild the Excel versions (same data, different headers per file):

```bash
npm run generate:samples
```

Outputs `source-a.xlsx`, `source-b.xlsx`, and `source-c.xlsx` under `public/samples/`.

## How upload works

1. The browser sends `multipart/form-data` to `POST /api/upload` with one or more files (`field name: files`).
2. The server reads each file with the `xlsx` library (supports `.xlsx`, `.xls`, `.csv`).
3. Each sheet becomes an array of row objects keyed by header text; the **source label** is derived from the filename (and sheet name if there are multiple sheets).

See `lib/parser.ts` and `app/api/upload/route.ts`.

## How normalization works

`POST /api/normalize` accepts `{ sources: ParsedSource[] }` and flattens rows through `lib/normalizer.ts`:

- Header names are matched case-insensitively against synonym lists (for example **Item**, **Product Name**, **Label** → `item_name`; **Price**, **Cost**, **Amount** → `unit_price`).
- Missing optional fields are safe defaults (`category` → `"General"`, `brand` can be `"—"` if absent).
- `source_name` defaults to the parsed source label when the sheet does not include an explicit source column.

The unified shape is defined in `lib/types.ts` (`UnifiedItem`).

## Comparison and insights

`POST /api/compare` accepts `{ items: UnifiedItem[] }` and:

1. **Groups** rows with the same normalized `item_name` + `brand` + `model_year` (`lib/matcher.ts`).
2. Builds a row per group with **one price column per source**, highlights the **lowest** price, and attaches a **mock `market_price`** derived from the group key and local prices (`lib/insights.ts`) to simulate an external benchmark.
3. Flags **Under market** when the best source price is below the benchmark, and **Best value** when that price is among the best across sources and clearly below the benchmark.

## Deploy to Vercel

1. Push the repo to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new) and use the default Next.js settings.
3. Deploy. No database or env vars are required for the demo.

**Limits (Hobby):** keep uploads small (roughly **under 4.5 MB** per request). This app rejects files larger than 4 MB in `/api/upload` to stay within typical serverless payload limits.

## Project structure

| Path | Role |
|------|------|
| `app/page.tsx` | Dashboard (summary, filters, table) |
| `app/upload/page.tsx` | Multi-file upload + demo loader |
| `app/api/upload/route.ts` | Parse spreadsheets → JSON |
| `app/api/normalize/route.ts` | Map rows → `UnifiedItem[]` |
| `app/api/compare/route.ts` | Group, benchmark, insights |
| `lib/parser.ts` | Excel/CSV → rows |
| `lib/normalizer.ts` | Column aliasing + typing |
| `lib/matcher.ts` | Match key + comparison rows |
| `lib/insights.ts` | Mock market + flags |
| `lib/compare.ts` | Orchestrates compare result + summary |
| `components/` | `Upload`, `Table`, `Filters`, `SummaryCards`, `Header` |

Results from a successful run are stored in **`sessionStorage`** (`COMPARE_STORAGE_KEY` in `lib/constants.ts`) so the dashboard can reload without a database.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run generate:samples` | Write sample `.xlsx` files to `public/samples/` |
