import { Product } from "./types";

/** Ordered column definitions for the bulk (xlsx) export. */
export const EXPORT_COLUMNS: { key: keyof Product; label: string }[] = [
  { key: "id", label: "ID" },
  { key: "created_at", label: "Submitted At" },
  { key: "product_name", label: "Product Name" },
  { key: "price", label: "Wholesale Price (INR)" },
  { key: "moq", label: "MOQ" },
  { key: "colors", label: "Colors" },
  { key: "sizes", label: "Sizes" },
  { key: "fabric", label: "Fabric" },
  { key: "fit", label: "Fit" },
  { key: "description", label: "Description" },
  { key: "dispatch_time", label: "Dispatch Time" },
  { key: "shipping_info", label: "Shipping" },
  { key: "business_type", label: "Business Type" },
  { key: "seller_name", label: "Company Name" },
  { key: "seller_location", label: "City & State" },
  { key: "seller_phone", label: "Number" },
  { key: "seller_whatsapp", label: "WhatsApp" },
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
