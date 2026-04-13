import type { ComparisonRow, UnifiedItem } from "./types";
import { mockMarketPrice, rowIsBestValue, rowIsUnderMarket } from "./insights";

function normPart(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9\s-]/gi, "");
}

export function buildMatchKey(item: UnifiedItem): string {
  const name = normPart(item.item_name);
  const brand = normPart(item.brand);
  const year = item.model_year ?? "null";
  return `${name}|${brand}|${year}`;
}

export type MatchGroup = {
  matchKey: string;
  representative: UnifiedItem;
  items: UnifiedItem[];
};

/**
 * Cluster rows that refer to the same logical item across sources.
 */
export function groupByMatch(items: UnifiedItem[]): MatchGroup[] {
  const map = new Map<string, UnifiedItem[]>();
  for (const item of items) {
    const key = buildMatchKey(item);
    const list = map.get(key);
    if (list) list.push(item);
    else map.set(key, [item]);
  }

  const groups: MatchGroup[] = [];
  for (const [matchKey, groupItems] of map) {
    const representative = pickRepresentative(groupItems);
    groups.push({ matchKey, representative, items: groupItems });
  }
  groups.sort((a, b) =>
    a.representative.item_name.localeCompare(b.representative.item_name),
  );
  return groups;
}

function pickRepresentative(items: UnifiedItem[]): UnifiedItem {
  return [...items].sort((a, b) => a.source_name.localeCompare(b.source_name))[0];
}

/**
 * Merge groups into dashboard rows with one column per source.
 */
export function groupsToComparisonRows(
  groups: MatchGroup[],
  sourceOrder: string[],
): ComparisonRow[] {
  const rows: ComparisonRow[] = [];

  for (const g of groups) {
    const sourcePrices: Record<string, number | null> = {};
    for (const s of sourceOrder) sourcePrices[s] = null;

    let lowest: { source: string; price: number } | null = null;

    for (const it of g.items) {
      const p = it.unit_price;
      if (p === null || p === undefined) continue;
      const prev = sourcePrices[it.source_name];
      if (prev === null || prev === undefined || p < prev) {
        sourcePrices[it.source_name] = p;
      }
    }

    for (const s of sourceOrder) {
      const p = sourcePrices[s];
      if (p === null || p === undefined) continue;
      if (!lowest || p < lowest.price) lowest = { source: s, price: p };
    }

    const pricesForMarket = Object.values(sourcePrices).filter(
      (v): v is number => v !== null && v !== undefined,
    );
    const market_price = mockMarketPrice(g.matchKey, pricesForMarket);

    const lowestPrice = lowest?.price ?? null;
    const lowestSource = lowest?.source ?? null;
    const diffVsMarket =
      lowestPrice !== null ? Math.round((lowestPrice - market_price) * 100) / 100 : null;

    const isUnderMarket = rowIsUnderMarket(lowestPrice, market_price);
    const isBestValue = rowIsBestValue(lowestPrice, market_price, pricesForMarket);

    rows.push({
      id: g.matchKey,
      matchKey: g.matchKey,
      item_name: g.representative.item_name,
      brand: g.representative.brand,
      category: g.representative.category,
      model_year: g.representative.model_year,
      sourcePrices,
      sourceNamesOrdered: [...sourceOrder],
      lowestSource,
      lowestPrice,
      market_price,
      diffVsMarket,
      isUnderMarket,
      isBestValue,
    });
  }

  return rows;
}

export function uniqueSources(items: UnifiedItem[]): string[] {
  const set = new Set<string>();
  for (const it of items) set.add(it.source_name);
  return [...set].sort((a, b) => a.localeCompare(b));
}
