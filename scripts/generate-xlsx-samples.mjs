/**
 * One-off script: writes inconsistent sample workbooks to public/samples/
 * Run: node scripts/generate-xlsx-samples.mjs
 */
import XLSX from "xlsx";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "public", "samples");

const a = XLSX.utils.aoa_to_sheet([
  ["Item", "Year", "Price"],
  ["Aurora Desk Lamp", 2024, 48.0],
  ["Nimbus USB Hub", 2023, 22.5],
  ["Vertex Noise Monitor", 2024, 189.99],
  ["Solstice Cable Kit", 2022, 15.75],
]);
const wbA = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wbA, a, "Export");

const b = XLSX.utils.aoa_to_sheet([
  ["Product Name", "Model", "Unit Cost"],
  ["Aurora Desk Lamp", 2024, 44.99],
  ["Nimbus USB Hub", 2023, 24.0],
  ["Vertex Noise Monitor", 2024, 179.0],
  ["Solstice Cable Kit", 2022, 16.5],
]);
const wbB = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wbB, b, "Sheet1");

const c = XLSX.utils.aoa_to_sheet([
  ["Label", "Category", "Amount"],
  ["Aurora Desk Lamp", "Lighting", 51.25],
  ["Nimbus USB Hub", "Accessories", 21.0],
  ["Vertex Noise Monitor", "Sensors", 195.0],
  ["Solstice Cable Kit", "Consumables", 14.25],
]);
const wbC = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wbC, c, "Data");

fs.mkdirSync(outDir, { recursive: true });
XLSX.writeFile(wbA, path.join(outDir, "source-a.xlsx"));
XLSX.writeFile(wbB, path.join(outDir, "source-b.xlsx"));
XLSX.writeFile(wbC, path.join(outDir, "source-c.xlsx"));
console.log("Wrote source-a/b/c.xlsx to", outDir);
