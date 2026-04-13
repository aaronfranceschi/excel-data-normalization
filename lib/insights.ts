/**
 * Mock "market" benchmark — stable per match key, anchored to observed prices.
 * Simulates an external pricing API without network I/O.
 */

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mockMarketPrice(matchKey: string, anchorPrices: number[]): number {
  const base =
    anchorPrices.length > 0
      ? anchorPrices.reduce((a, b) => a + b, 0) / anchorPrices.length
      : 100;
  const h = hashString(matchKey);
  const jitter = 0.92 + (h % 17) / 100;
  const raw = base * jitter * 1.06;
  return Math.round(raw * 100) / 100;
}

export function rowIsUnderMarket(
  lowestPrice: number | null,
  market_price: number,
): boolean {
  if (lowestPrice === null) return false;
  return lowestPrice < market_price * 0.995;
}

export function rowIsBestValue(
  lowestPrice: number | null,
  market_price: number,
  allSourcePrices: number[],
): boolean {
  if (lowestPrice === null || allSourcePrices.length === 0) return false;
  const minAmongSources = Math.min(...allSourcePrices);
  const isLowestTier = Math.abs(lowestPrice - minAmongSources) < 1e-6;
  const beatsMarket = lowestPrice <= market_price * 0.98;
  return isLowestTier && beatsMarket;
}
