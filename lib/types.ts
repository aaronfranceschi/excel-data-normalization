/**
 * Shared data models for upload → normalize → compare pipeline.
 */

export type UnifiedItem = {
  item_name: string;
  brand: string;
  category: string;
  model_year: number | null;
  source_name: string;
  unit_price: number | null;
  sku: string | null;
};

export type ParsedSource = {
  sourceName: string;
  fileName: string;
  sheetName: string;
  rows: Record<string, unknown>[];
};

export type ComparisonRow = {
  id: string;
  matchKey: string;
  item_name: string;
  brand: string;
  category: string;
  model_year: number | null;
  /** Price per source label (e.g. "Vendor A") */
  sourcePrices: Record<string, number | null>;
  sourceNamesOrdered: string[];
  lowestSource: string | null;
  lowestPrice: number | null;
  /** Mock external benchmark */
  market_price: number;
  /** lowestPrice - market_price (negative = under market) */
  diffVsMarket: number | null;
  isUnderMarket: boolean;
  /** Lowest among sources and meaningfully below benchmark */
  isBestValue: boolean;
};

export type CompareSummary = {
  totalItems: number;
  matchedGroups: number;
  lowestPriceOpportunities: number;
  sourceCount: number;
  sources: string[];
};

export type CompareResult = {
  summary: CompareSummary;
  rows: ComparisonRow[];
};
