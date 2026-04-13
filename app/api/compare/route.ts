import { NextResponse } from "next/server";
import { buildCompareResult } from "@/lib/compare";
import type { UnifiedItem } from "@/lib/types";

export const runtime = "nodejs";

type Body = {
  items?: UnifiedItem[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const items = body.items;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Body must include a non-empty \"items\" array." },
        { status: 400 },
      );
    }

    const result = buildCompareResult(items as UnifiedItem[]);
    return NextResponse.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Comparison failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
