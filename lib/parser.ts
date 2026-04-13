import * as XLSX from "xlsx";
import type { ParsedSource } from "./types";

function slugFromFilename(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").trim() || "source";
  return base.replace(/[^\w\s-]/g, "").replace(/\s+/g, " ");
}

function cellToString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return String(value).trim();
}

function rowToRecord(
  headers: string[],
  row: unknown[],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (let i = 0; i < headers.length; i++) {
    const key = headers[i];
    if (!key) continue;
    out[key] = row[i];
  }
  return out;
}

/**
 * Parse .xlsx / .xls / .csv buffer into a single sheet's rows as plain objects.
 * Uses the first sheet for CSV; all non-empty sheets for Excel.
 */
export function parseSpreadsheetBuffer(
  buffer: ArrayBuffer,
  fileName: string,
): ParsedSource[] {
  const ext = fileName.toLowerCase();
  const readOpts: XLSX.ParsingOptions = {
    type: "array",
    raw: false,
    cellDates: true,
  };

  const workbook = XLSX.read(buffer, readOpts);
  const sourceBase = slugFromFilename(fileName);

  const results: ParsedSource[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
      blankrows: false,
    }) as unknown[][];

    if (matrix.length === 0) continue;

    const headerRow = matrix[0].map((c) => cellToString(c));
    const hasHeader = headerRow.some((h) => h.length > 0);
    if (!hasHeader) continue;

    const headers = headerRow.map((h, i) => h || `Column_${i + 1}`);
    const dataRows: Record<string, unknown>[] = [];

    for (let r = 1; r < matrix.length; r++) {
      const row = matrix[r] as unknown[];
      if (!row || row.every((c) => cellToString(c) === "")) continue;
      const padded = [...row];
      while (padded.length < headers.length) padded.push("");
      dataRows.push(rowToRecord(headers, padded.slice(0, headers.length)));
    }

    if (dataRows.length === 0) continue;

    const label =
      workbook.SheetNames.length > 1 ? `${sourceBase} — ${sheetName}` : sourceBase;

    results.push({
      sourceName: label,
      fileName,
      sheetName,
      rows: dataRows,
    });

    // Single-sheet CSV: one result only
    if (ext.endsWith(".csv")) break;
  }

  if (results.length === 0) {
    throw new Error(`No tabular data found in "${fileName}".`);
  }

  return results;
}
