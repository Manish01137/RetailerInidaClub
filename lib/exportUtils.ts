import { Product } from "./types";

/** Ordered column definitions shared by bulk (xlsx) and single (csv) export. */
export const EXPORT_COLUMNS: { key: keyof Product; label: string }[] = [
  { key: "id", label: "ID" },
  { key: "created_at", label: "Submitted At" },
  { key: "product_name", label: "Product Name" },
  { key: "style_no", label: "Style No" },
  { key: "brand", label: "Brand" },
  { key: "price", label: "Wholesale Price (INR)" },
  { key: "moq", label: "MOQ" },
  { key: "colors", label: "Colors" },
  { key: "sizes", label: "Sizes" },
  { key: "fabric", label: "Fabric" },
  { key: "fit", label: "Fit" },
  { key: "description", label: "Description" },
  { key: "dispatch_time", label: "Dispatch Time" },
  { key: "shipping_info", label: "Shipping" },
  { key: "pieces_per_box", label: "Pieces Per Box" },
  { key: "mixed_sizes_available", label: "Mixed Sizes Available" },
  { key: "gst_bill_available", label: "GST Bill Available" },
  { key: "seller_name", label: "Seller Name" },
  { key: "seller_location", label: "Seller Location" },
  { key: "seller_phone", label: "Seller Phone" },
  { key: "seller_whatsapp", label: "Seller WhatsApp" },
  { key: "image_urls", label: "Image URLs" },
];

function cellValue(product: Product, key: keyof Product): string {
  const v = product[key];
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.join(" | ");
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (key === "created_at") return new Date(v as string).toLocaleString("en-IN");
  return String(v);
}

/** Flat object keyed by human labels — for XLSX sheet rows. */
export function toExportRow(product: Product): Record<string, string> {
  const row: Record<string, string> = {};
  for (const col of EXPORT_COLUMNS) {
    row[col.label] = cellValue(product, col.key);
  }
  return row;
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Two-column (Field, Value) CSV for a single product one-pager. */
export function singleProductCsv(product: Product): string {
  const lines = ["Field,Value"];
  for (const col of EXPORT_COLUMNS) {
    lines.push(`${csvEscape(col.label)},${csvEscape(cellValue(product, col.key))}`);
  }
  return "﻿" + lines.join("\r\n");
}
