import type { CompareResult, UnifiedItem } from "./types";
import {
  groupByMatch,
  groupsToComparisonRows,
  uniqueSources,
  type MatchGroup,
} from "./matcher";

function distinctSourceCount(g: MatchGroup): number {
  return new Set(g.items.map((i) => i.source_name)).size;
}

/**
 * Full comparison pipeline from normalized rows.
 */
export function buildCompareResult(items: UnifiedItem[]): CompareResult {
  const sources = uniqueSources(items);
  const groups = groupByMatch(items);

  const matchedGroups = groups.filter((g) => distinctSourceCount(g) >= 2).length;

  const rows = groupsToComparisonRows(groups, sources);

  const lowestPriceOpportunities = rows.filter((r) => r.isUnderMarket).length;

  return {
    summary: {
      totalItems: items.length,
      matchedGroups,
      lowestPriceOpportunities,
      sourceCount: sources.length,
      sources,
    },
    rows,
  };
}
