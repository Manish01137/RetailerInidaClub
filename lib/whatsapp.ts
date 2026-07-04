import { Product } from "./types";

const BIZ_EMOJI: Record<string, string> = {
  Manufacturer: "🏭",
  Wholesaler: "🏬",
  Importer: "🚢",
};

/**
 * Builds a ready-to-share WhatsApp product message. Empty fields are skipped
 * so the message stays clean.
 */
export function buildWhatsappMessage(p: Product): string {
  const blocks: string[][] = [];

  blocks.push(["🛍️ *Retailer's Club India*"]);

  const pricing: string[] = [
    `💰 Wholesale: ₹${Number(p.price).toLocaleString("en-IN")}/piece`,
    `📦 MOQ: ${p.moq} pcs`,
  ];
  if (p.business_type) {
    pricing.push(`${BIZ_EMOJI[p.business_type] || "🏭"} ${p.business_type}`);
  }
  blocks.push(pricing);

  const spec: string[] = [];
  if (p.colors && p.colors.length) spec.push(`🎨 Colors: ${p.colors.join(", ")}`);
  if (p.sizes && p.sizes.length) spec.push(`📏 Sizes: ${p.sizes.join(" | ")}`);
  if (p.fabric) spec.push(`🧵 Fabric: ${p.fabric}`);
  if (p.fit) spec.push(`👕 Fit: ${p.fit}`);
  if (p.dispatch_time) spec.push(`🚚 Dispatch: ${p.dispatch_time}`);
  if (p.shipping_info) spec.push(`🌍 Shipping: ${p.shipping_info}`);
  if (spec.length) blocks.push(spec);

  const seller: string[] = [];
  if (p.seller_name) seller.push(`🏢 Company: ${p.seller_name}`);
  if (p.seller_location) seller.push(`📍 ${p.seller_location}`);
  if (p.seller_phone) seller.push(`📞 ${p.seller_phone}`);
  if (seller.length) blocks.push(seller);

  blocks.push(["✅ Interested retailers, contact the supplier directly."]);

  return blocks.map((b) => b.join("\n")).join("\n\n");
}
