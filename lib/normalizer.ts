import type { UnifiedItem } from "./types";

/** Map canonical field → header synonyms (lowercased for matching). */
const ALIASES: Record<keyof UnifiedItem, string[]> = {
  item_name: [
    "item",
    "product",
    "product name",
    "name",
    "label",
    "title",
    "description",
    "item name",
  ],
  brand: ["brand", "maker", "manufacturer", "vendor", "supplier"],
  category: ["category", "type", "class", "group", "family", "segment"],
  model_year: ["year", "model", "model year", "yr", "vintage"],
  source_name: ["source", "origin", "channel"],
  unit_price: ["price", "cost", "amount", "unit price", "unit cost", "list", "msrp", "rate"],
  sku: ["sku", "id", "code", "part #", "part number", "item id", "product id"],
};

function normalizeHeader(h: string): string {
  return h
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[_#]/g, " ");
}

/** Build lookup: normalized header string → original key on row */
function buildHeaderMap(row: Record<string, unknown>): Map<string, string> {
  const map = new Map<string, string>();
  for (const key of Object.keys(row)) {
    map.set(normalizeHeader(key), key);
  }
  return map;
}

function pickField(
  headerMap: Map<string, string>,
  row: Record<string, unknown>,
  field: keyof UnifiedItem,
  aliases: string[],
): unknown {
  for (const alias of aliases) {
    const actual = headerMap.get(normalizeHeader(alias));
    if (actual !== undefined && row[actual] !== undefined && row[actual] !== "") {
      return row[actual];
    }
  }
  return undefined;
}

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const s = String(value).trim().replace(/[$€£,\s]/g, "");
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

function parseYear(value: unknown): number | null {
  const n = parseNumber(value);
  if (n === null) return null;
  const y = Math.round(n);
  if (y >= 1900 && y <= 2100) return y;
  if (y >= 0 && y <= 99) return 2000 + y;
  return null;
}

function parseString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return String(value.getFullYear());
  }
  return String(value).trim();
}

/**
 * Map a messy row into UnifiedItem; skips rows with no recognizable name.
 */
export function normalizeRow(
  row: Record<string, unknown>,
  fallbackSource: string,
): UnifiedItem | null {
  const headerMap = buildHeaderMap(row);

  const item_name = parseString(
    pickField(headerMap, row, "item_name", ALIASES.item_name),
  );
  if (!item_name) return null;

  const brand = parseString(
    pickField(headerMap, row, "brand", ALIASES.brand),
  );
  const category = parseString(
    pickField(headerMap, row, "category", ALIASES.category),
  );

  const yearRaw = pickField(headerMap, row, "model_year", ALIASES.model_year);
  const model_year = parseYear(yearRaw);

  const sourceFromRow = parseString(
    pickField(headerMap, row, "source_name", ALIASES.source_name),
  );
  const source_name = sourceFromRow || fallbackSource;

  const unit_price = parseNumber(
    pickField(headerMap, row, "unit_price", ALIASES.unit_price),
  );

  const skuRaw = pickField(headerMap, row, "sku", ALIASES.sku);
  const sku = skuRaw !== undefined && skuRaw !== "" ? parseString(skuRaw) : null;

  return {
    item_name,
    brand: brand || "—",
    category: category || "General",
    model_year,
    source_name,
    unit_price,
    sku,
  };
}

export function normalizeRows(
  rows: Record<string, unknown>[],
  fallbackSource: string,
): UnifiedItem[] {
  const out: UnifiedItem[] = [];
  for (const row of rows) {
    const n = normalizeRow(row, fallbackSource);
    if (n) out.push(n);
  }
  return out;
}
