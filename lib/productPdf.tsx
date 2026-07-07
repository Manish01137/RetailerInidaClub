import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { Product } from "./types";

// Brand palette
const NAVY = "#0B1F3A";
const SAFFRON = "#F5821F";
const GREEN = "#0F9D45";
const SLATE = "#4A5568";
const LIGHT = "#F1F3F6";

const s = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 44,
    paddingHorizontal: 34,
    fontSize: 10,
    color: SLATE,
    fontFamily: "Helvetica",
  },
  // header
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: NAVY,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  badgeText: { color: "#fff", fontSize: 14, fontFamily: "Helvetica-Bold" },
  brandName: {
    fontSize: 15,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    letterSpacing: 1,
  },
  brandSub: {
    fontSize: 8,
    color: SAFFRON,
    letterSpacing: 2,
    marginTop: 2,
    fontFamily: "Helvetica-Bold",
  },
  tricolor: { flexDirection: "row", height: 3, marginBottom: 16 },
  // title
  productName: { fontSize: 20, fontFamily: "Helvetica-Bold", color: NAVY },
  meta: { fontSize: 8.5, color: SLATE, marginTop: 3, marginBottom: 14 },
  // highlight boxes
  boxRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  box: {
    flex: 1,
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: "#E2E6EC",
  },
  boxNavy: { backgroundColor: NAVY, borderColor: NAVY },
  boxLabel: { fontSize: 7, letterSpacing: 1, color: SLATE, marginBottom: 3 },
  boxLabelLight: { color: "#B9C4D4" },
  boxValue: { fontSize: 13, fontFamily: "Helvetica-Bold", color: NAVY },
  boxValueLight: { color: "#fff" },
  // images
  coverWrap: {
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E6EC",
    marginBottom: 8,
    alignItems: "center",
    backgroundColor: LIGHT,
  },
  cover: { width: "100%", height: 220, objectFit: "contain" },
  thumbRow: { flexDirection: "row", gap: 6, marginBottom: 16, flexWrap: "wrap" },
  thumb: {
    width: 70,
    height: 70,
    objectFit: "cover",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#E2E6EC",
  },
  // section
  sectionTitle: {
    fontSize: 8,
    letterSpacing: 2,
    color: NAVY,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
    marginTop: 4,
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: "50%", marginBottom: 9, paddingRight: 10 },
  cellLabel: { fontSize: 7, letterSpacing: 1, color: SLATE, marginBottom: 2 },
  cellValue: { fontSize: 10.5, color: NAVY, fontFamily: "Helvetica-Bold" },
  divider: { height: 1, backgroundColor: "#E2E6EC", marginVertical: 12 },
  sellerCard: {
    backgroundColor: LIGHT,
    borderRadius: 6,
    padding: 12,
    marginTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 34,
    right: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: SLATE,
    borderTopWidth: 1,
    borderTopColor: "#E2E6EC",
    paddingTop: 6,
  },
});

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Cell({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={s.cell}>
      <Text style={s.cellLabel}>{label.toUpperCase()}</Text>
      <Text style={s.cellValue}>{value}</Text>
    </View>
  );
}

function ProductSheet({ product }: { product: Product }) {
  const images = product.image_urls ?? [];
  const price = `Rs. ${Number(product.price).toLocaleString("en-IN")}`;

  return (
    <Document
      title={`RCI Product Sheet — ${product.product_name}`}
      author="Retailer's Club India"
    >
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.headerRow}>
          <View style={s.badge}>
            <Text style={s.badgeText}>RCI</Text>
          </View>
          <View>
            <Text style={s.brandName}>RETAILER&apos;S CLUB INDIA</Text>
            <Text style={s.brandSub}>WHOLESALE PRODUCT SHEET</Text>
          </View>
        </View>
        <View style={s.tricolor}>
          <View style={{ flex: 1, backgroundColor: SAFFRON }} />
          <View style={{ flex: 1, backgroundColor: "#FFFFFF" }} />
          <View style={{ flex: 1, backgroundColor: GREEN }} />
        </View>

        {/* Title */}
        <Text style={s.productName}>{product.product_name}</Text>
        <Text style={s.meta}>Submitted {fmtDate(product.created_at)}</Text>

        {/* Highlights */}
        <View style={s.boxRow}>
          <View style={[s.box, s.boxNavy]}>
            <Text style={[s.boxLabel, s.boxLabelLight]}>WHOLESALE PRICE</Text>
            <Text style={[s.boxValue, s.boxValueLight]}>{price}</Text>
          </View>
          <View style={s.box}>
            <Text style={s.boxLabel}>MOQ</Text>
            <Text style={s.boxValue}>{product.moq} pcs</Text>
          </View>
          <View style={s.box}>
            <Text style={s.boxLabel}>BUSINESS TYPE</Text>
            <Text style={s.boxValue}>{product.business_type || "—"}</Text>
          </View>
        </View>

        {/* Images */}
        {images.length > 0 && (
          <>
            <View style={s.coverWrap}>
              <Image src={images[0]} style={s.cover} />
            </View>
            {images.length > 1 && (
              <View style={s.thumbRow}>
                {images.slice(1, 6).map((url, i) => (
                  <Image key={i} src={url} style={s.thumb} />
                ))}
              </View>
            )}
          </>
        )}

        {/* Product details */}
        <Text style={s.sectionTitle}>PRODUCT DETAILS</Text>
        <View style={s.grid}>
          <Cell label="Colors" value={product.colors?.join(", ")} />
          <Cell label="Sizes" value={product.sizes?.join(", ")} />
          <Cell label="Fabric" value={product.fabric} />
          <Cell label="Fit" value={product.fit} />
          <Cell label="Dispatch Time" value={product.dispatch_time} />
          <Cell label="Shipping" value={product.shipping_info} />
        </View>

        {product.description ? (
          <View style={{ marginTop: 2 }}>
            <Text style={s.cellLabel}>DESCRIPTION</Text>
            <Text style={{ fontSize: 10.5, color: NAVY, marginTop: 2, lineHeight: 1.4 }}>
              {product.description}
            </Text>
          </View>
        ) : null}

        <View style={s.divider} />

        {/* Seller */}
        <Text style={s.sectionTitle}>SELLER CONTACT</Text>
        <View style={s.sellerCard}>
          <View style={s.grid}>
            <Cell label="Company Name" value={product.seller_name} />
            <Cell label="City & State" value={product.seller_location} />
            <Cell label="Number" value={product.seller_phone} />
            <Cell label="WhatsApp" value={product.seller_whatsapp} />
            <Cell label="Business Type" value={product.business_type} />
          </View>
        </View>

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text>Retailer&apos;s Club India — Wholesale B2B Clothing Network</Text>
          <Text>ID: {product.id.slice(0, 8)}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderProductPdf(product: Product): Promise<Buffer> {
  return renderToBuffer(<ProductSheet product={product} />);
}
