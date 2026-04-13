import { NextResponse } from "next/server";
import { parseSpreadsheetBuffer } from "@/lib/parser";
import type { ParsedSource } from "@/lib/types";

export const runtime = "nodejs";

const MAX_FILES = 5;
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const ct = request.headers.get("content-type") || "";
    if (!ct.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Expected multipart/form-data." },
        { status: 400 },
      );
    }

    const form = await request.formData();
    const files = form.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json(
        { error: "No files uploaded. Use field name \"files\"." },
        { status: 400 },
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Too many files (max ${MAX_FILES}).` },
        { status: 400 },
      );
    }

    const allParsed: ParsedSource[] = [];

    for (const file of files) {
      if (!(file instanceof File) || !file.size) continue;

      const name = file.name || "upload.bin";
      const lower = name.toLowerCase();
      if (
        !lower.endsWith(".xlsx") &&
        !lower.endsWith(".xls") &&
        !lower.endsWith(".csv")
      ) {
        return NextResponse.json(
          { error: `Unsupported format: ${name}. Use .xlsx, .xls, or .csv.` },
          { status: 400 },
        );
      }

      if (file.size > MAX_BYTES) {
        return NextResponse.json(
          { error: `File too large: ${name} (max ${MAX_BYTES / 1024 / 1024} MB).` },
          { status: 400 },
        );
      }

      const buf = await file.arrayBuffer();
      const parsed = parseSpreadsheetBuffer(buf, name);
      allParsed.push(...parsed);
    }

    if (allParsed.length === 0) {
      return NextResponse.json(
        { error: "No parseable spreadsheet data found." },
        { status: 400 },
      );
    }

    return NextResponse.json({ sources: allParsed });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
