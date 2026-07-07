"use client";

import { useEffect, useState } from "react";
import { Product } from "@/lib/types";
import { buildWhatsappMessage } from "@/lib/whatsapp";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value === null || value === undefined || value === "" ) return null;
  return (
    <div>
      <dt className="brand-label text-slate/60">{label}</dt>
      <dd className="mt-0.5 text-navy">{value}</dd>
    </div>
  );
}

function Pills({ items, tone }: { items?: string[] | null; tone: string }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-0.5 flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span key={it} className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>
          {it}
        </span>
      ))}
    </div>
  );
}

export default function ProductDetailModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const images = product.image_urls ?? [];
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  async function copyWhatsapp() {
    const msg = buildWhatsappMessage(product);
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // Fallback for browsers/contexts without clipboard API
      const ta = document.createElement("textarea");
      ta.value = msg;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-card-hover sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate font-heading text-xl font-bold text-navy">
              {product.product_name}
            </h2>
            <p className="mt-0.5 text-xs text-slate/70">
              {product.style_no ? `Style ${product.style_no} · ` : ""}
              Submitted {fmtDate(product.created_at)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy hover:bg-navy/5"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* actions */}
        <div className="flex flex-wrap gap-2 border-b border-slate/10 bg-off-white px-5 py-3">
          <button
            type="button"
            onClick={copyWhatsapp}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
              copied ? "bg-navy" : "bg-green hover:opacity-90"
            }`}
          >
            {copied ? "✓ Copied!" : "📋 Copy WhatsApp Message"}
          </button>
          <a
            href={`/api/admin/images/${product.id}`}
            className="btn-outline py-2 text-sm"
          >
            🖼️ Download Images (ZIP)
          </a>
          <a
            href={`/api/admin/export/${product.id}`}
            className="btn-outline py-2 text-sm"
          >
            📄 Download PDF
          </a>
        </div>

        {/* body */}
        <div className="overflow-y-auto px-5 py-5">
          {/* gallery */}
          {images.length > 0 && (
            <div className="mb-5">
              <div className="overflow-hidden rounded-xl border border-slate/10 bg-off-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[active]}
                  alt={`${product.product_name} ${active + 1}`}
                  className="mx-auto max-h-[46vh] w-full object-contain"
                />
              </div>
              {images.length > 1 && (
                <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
                  {images.map((url, i) => (
                    <button
                      key={url}
                      onClick={() => setActive(i)}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                        i === active ? "border-saffron" : "border-transparent"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* price band */}
          <div className="mb-5 flex flex-wrap gap-3">
            <div className="rounded-xl bg-navy px-4 py-2 text-white">
              <p className="brand-label text-white/70">Wholesale</p>
              <p className="font-heading text-lg font-bold">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-xl border border-slate/15 px-4 py-2">
              <p className="brand-label text-slate/60">MOQ</p>
              <p className="font-heading text-lg font-bold text-navy">
                {product.moq} pcs
              </p>
            </div>
            {product.business_type && (
              <div className="rounded-xl border border-slate/15 px-4 py-2">
                <p className="brand-label text-slate/60">Business Type</p>
                <p className="font-heading text-lg font-bold text-navy">
                  {product.business_type}
                </p>
              </div>
            )}
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="brand-label text-slate/60">Colors</dt>
              <Pills items={product.colors} tone="bg-magenta/10 text-magenta" />
              {(!product.colors || product.colors.length === 0) && (
                <dd className="mt-0.5 text-slate/50">—</dd>
              )}
            </div>
            <div>
              <dt className="brand-label text-slate/60">Sizes</dt>
              <Pills items={product.sizes} tone="bg-sky/10 text-sky" />
              {(!product.sizes || product.sizes.length === 0) && (
                <dd className="mt-0.5 text-slate/50">—</dd>
              )}
            </div>
            <Field label="Fabric" value={product.fabric} />
            <Field label="Fit" value={product.fit} />
            <Field label="Dispatch Time" value={product.dispatch_time} />
            <Field label="Shipping" value={product.shipping_info} />
          </dl>

          {product.description && (
            <div className="mt-5">
              <p className="brand-label text-slate/60">Description</p>
              <p className="mt-1 whitespace-pre-line text-navy">
                {product.description}
              </p>
            </div>
          )}

          {/* seller */}
          <div className="mt-5 rounded-xl border border-slate/10 bg-off-white p-4">
            <p className="brand-label mb-2 text-navy">Seller Contact</p>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Field label="Company Name" value={product.seller_name} />
              <Field label="City & State" value={product.seller_location} />
              <Field label="Business Type" value={product.business_type} />
              <Field
                label="Number"
                value={
                  product.seller_phone ? (
                    <a
                      className="text-sky underline"
                      href={`tel:${product.seller_phone}`}
                    >
                      {product.seller_phone}
                    </a>
                  ) : undefined
                }
              />
              <Field
                label="WhatsApp"
                value={
                  product.seller_whatsapp ? (
                    <a
                      className="text-green underline"
                      href={`https://wa.me/${product.seller_whatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {product.seller_whatsapp}
                    </a>
                  ) : undefined
                }
              />
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
