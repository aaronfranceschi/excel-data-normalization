import { NextResponse } from "next/server";
import { normalizeRows } from "@/lib/normalizer";
import type { ParsedSource, UnifiedItem } from "@/lib/types";

export const runtime = "nodejs";

type Body = {
  sources?: ParsedSource[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const sources = body.sources;

    if (!Array.isArray(sources) || sources.length === 0) {
      return NextResponse.json(
        { error: "Body must include a non-empty \"sources\" array." },
        { status: 400 },
      );
    }

    const items: UnifiedItem[] = [];

    for (const src of sources) {
      if (!src || typeof src.sourceName !== "string" || !Array.isArray(src.rows)) {
        return NextResponse.json(
          { error: "Each source needs sourceName (string) and rows (array)." },
          { status: 400 },
        );
      }
      items.push(...normalizeRows(src.rows as Record<string, unknown>[], src.sourceName));
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "No rows could be normalized. Check headers (Item, Price, etc.)." },
        { status: 400 },
      );
    }

    return NextResponse.json({ items });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Normalization failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
