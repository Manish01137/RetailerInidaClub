"use client";

import { useState } from "react";
import ImageUploader, { LocalImage } from "./ImageUploader";
import TagInput from "./TagInput";
import { FIT_OPTIONS, SIZE_OPTIONS } from "@/lib/types";

type FormState = {
  product_name: string;
  style_no: string;
  brand: string;
  price: string;
  moq: string;
  colors: string[];
  sizes: string[];
  fabric: string;
  fit: string;
  description: string;
  dispatch_time: string;
  shipping_info: string;
  pieces_per_box: string;
  mixed_sizes_available: boolean;
  gst_bill_available: boolean;
  seller_name: string;
  seller_location: string;
  seller_phone: string;
  seller_whatsapp: string;
};

const initialState: FormState = {
  product_name: "",
  style_no: "",
  brand: "",
  price: "",
  moq: "",
  colors: [],
  sizes: [],
  fabric: "",
  fit: "",
  description: "",
  dispatch_time: "",
  shipping_info: "Pan India",
  pieces_per_box: "",
  mixed_sizes_available: false,
  gst_bill_available: false,
  seller_name: "",
  seller_location: "",
  seller_phone: "",
  seller_whatsapp: "",
};

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card">
      <div className="mb-4 border-b border-slate/10 pb-3">
        <h3 className="font-heading text-lg font-bold text-navy">{title}</h3>
        {hint && <p className="mt-0.5 text-sm text-slate/70">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-3 rounded-lg border border-slate/15 bg-off-white px-4 py-3 text-left transition hover:border-navy/30"
    >
      <span className="text-sm font-medium text-navy">{label}</span>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-green" : "bg-slate/30"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export default function UploadForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = useState<FormState>(initialState);
  const [images, setImages] = useState<LocalImage[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  }

  function toggleSize(size: string) {
    set(
      "sizes",
      form.sizes.includes(size)
        ? form.sizes.filter((s) => s !== size)
        : [...form.sizes, size]
    );
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.product_name.trim()) e.product_name = "Product name is required.";
    if (!form.price.trim()) e.price = "Wholesale price is required.";
    else if (Number(form.price) <= 0 || Number.isNaN(Number(form.price)))
      e.price = "Enter a valid price.";
    if (!form.moq.trim()) e.moq = "MOQ is required.";
    else if (
      !Number.isInteger(Number(form.moq)) ||
      Number(form.moq) <= 0
    )
      e.moq = "Enter a valid whole number.";
    if (!form.seller_phone.trim()) e.seller_phone = "Phone number is required.";
    if (images.length === 0) e.images = "Please add at least one image.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) {
      // scroll to first error
      const first = document.querySelector("[data-error='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      // scalar / array fields as JSON
      const payload = {
        product_name: form.product_name.trim(),
        style_no: form.style_no.trim() || null,
        brand: form.brand.trim() || null,
        price: Number(form.price),
        moq: Number(form.moq),
        colors: form.colors,
        sizes: form.sizes,
        fabric: form.fabric.trim() || null,
        fit: form.fit || null,
        description: form.description.trim() || null,
        dispatch_time: form.dispatch_time.trim() || null,
        shipping_info: form.shipping_info.trim() || null,
        pieces_per_box: form.pieces_per_box
          ? Number(form.pieces_per_box)
          : null,
        mixed_sizes_available: form.mixed_sizes_available,
        gst_bill_available: form.gst_bill_available,
        seller_name: form.seller_name.trim() || null,
        seller_location: form.seller_location.trim() || null,
        seller_phone: form.seller_phone.trim(),
        seller_whatsapp: form.seller_whatsapp.trim() || null,
      };
      fd.append("data", JSON.stringify(payload));
      images.forEach((img) => fd.append("images", img.file, img.file.name));

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      onSuccess();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const errClass = (key: string) =>
    errors[key] ? "border-magenta focus:ring-magenta/20" : "";

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Images */}
      <Section
        title="Product Images"
        hint="First image becomes the cover. Add 3–5 clear photos for best results."
      >
        <div data-error={!!errors.images}>
          <ImageUploader
            images={images}
            onChange={(next) => {
              setImages(next);
              if (errors.images) setErrors((e) => ({ ...e, images: "" }));
            }}
            error={errors.images}
          />
        </div>
      </Section>

      {/* Basic info */}
      <Section title="Basic Info">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2" data-error={!!errors.product_name}>
            <label className="field-label">
              Product Name <span className="text-magenta">*</span>
            </label>
            <input
              className={`field-input ${errClass("product_name")}`}
              value={form.product_name}
              onChange={(e) => set("product_name", e.target.value)}
              placeholder="e.g. Men's Cotton Oversized T-Shirt"
            />
            {errors.product_name && (
              <p className="mt-1 text-sm text-magenta">{errors.product_name}</p>
            )}
          </div>
          <div>
            <label className="field-label">Style No</label>
            <input
              className="field-input"
              value={form.style_no}
              onChange={(e) => set("style_no", e.target.value)}
              placeholder="e.g. RCI-2045"
            />
          </div>
          <div>
            <label className="field-label">Brand</label>
            <input
              className="field-input"
              value={form.brand}
              onChange={(e) => set("brand", e.target.value)}
              placeholder="e.g. Urban Threads"
            />
          </div>
        </div>
      </Section>

      {/* Pricing & Order */}
      <Section title="Pricing &amp; Order">
        <div className="grid gap-4 sm:grid-cols-2">
          <div data-error={!!errors.price}>
            <label className="field-label">
              Wholesale Price (₹) <span className="text-magenta">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              className={`field-input ${errClass("price")}`}
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              placeholder="e.g. 249"
            />
            {errors.price && (
              <p className="mt-1 text-sm text-magenta">{errors.price}</p>
            )}
          </div>
          <div data-error={!!errors.moq}>
            <label className="field-label">
              MOQ (pieces) <span className="text-magenta">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              className={`field-input ${errClass("moq")}`}
              value={form.moq}
              onChange={(e) => set("moq", e.target.value)}
              placeholder="e.g. 50"
            />
            {errors.moq && (
              <p className="mt-1 text-sm text-magenta">{errors.moq}</p>
            )}
          </div>
        </div>
      </Section>

      {/* Variants */}
      <Section title="Variants" hint="Add every color and size you offer.">
        <div className="space-y-4">
          <div>
            <label className="field-label">Colors</label>
            <TagInput
              values={form.colors}
              onChange={(v) => set("colors", v)}
              placeholder="Type a color and press Enter (e.g. Navy Blue)"
              accent="magenta"
            />
          </div>
          <div>
            <label className="field-label">Sizes</label>
            <div className="flex flex-wrap gap-2">
              {SIZE_OPTIONS.map((size) => {
                const active = form.sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`chip ${
                      active
                        ? "border-navy bg-navy text-white"
                        : "border-slate/25 bg-white text-navy hover:border-navy"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
              <TagInput
                values={form.sizes.filter(
                  (s) => !SIZE_OPTIONS.includes(s as (typeof SIZE_OPTIONS)[number])
                )}
                onChange={(custom) =>
                  set("sizes", [
                    ...form.sizes.filter((s) =>
                      SIZE_OPTIONS.includes(s as (typeof SIZE_OPTIONS)[number])
                    ),
                    ...custom,
                  ])
                }
                placeholder="Custom size…"
                accent="sky"
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Fabric & Fit */}
      <Section title="Fabric &amp; Fit">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Fabric</label>
            <input
              className="field-input"
              value={form.fabric}
              onChange={(e) => set("fabric", e.target.value)}
              placeholder="e.g. 100% Cotton, 240 GSM"
            />
          </div>
          <div>
            <label className="field-label">Fit</label>
            <select
              className="field-input"
              value={form.fit}
              onChange={(e) => set("fit", e.target.value)}
            >
              <option value="">Select fit…</option>
              {FIT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Section>

      {/* Description */}
      <Section title="Description">
        <textarea
          rows={5}
          className="field-input resize-y"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder={
            "Add key highlights as bullet points, e.g.\n• Premium bio-washed cotton\n• Pre-shrunk, colorfast\n• Ready stock available"
          }
        />
      </Section>

      {/* Dispatch & Shipping */}
      <Section title="Dispatch &amp; Shipping">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Dispatch Time</label>
            <input
              className="field-input"
              value={form.dispatch_time}
              onChange={(e) => set("dispatch_time", e.target.value)}
              placeholder="e.g. 2 Days"
            />
          </div>
          <div>
            <label className="field-label">Shipping</label>
            <input
              className="field-input"
              value={form.shipping_info}
              onChange={(e) => set("shipping_info", e.target.value)}
              placeholder="e.g. Pan India"
            />
          </div>
        </div>
      </Section>

      {/* Packaging */}
      <Section title="Packaging">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Pieces per Box</label>
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              className="field-input"
              value={form.pieces_per_box}
              onChange={(e) => set("pieces_per_box", e.target.value)}
              placeholder="e.g. 12"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-1">
            <Toggle
              label="Mixed Sizes Available"
              checked={form.mixed_sizes_available}
              onChange={(v) => set("mixed_sizes_available", v)}
            />
            <Toggle
              label="GST Bill Available"
              checked={form.gst_bill_available}
              onChange={(v) => set("gst_bill_available", v)}
            />
          </div>
        </div>
      </Section>

      {/* Seller Contact */}
      <Section title="Seller Contact Info">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Name</label>
            <input
              className="field-input"
              value={form.seller_name}
              onChange={(e) => set("seller_name", e.target.value)}
              placeholder="Your name / firm name"
            />
          </div>
          <div>
            <label className="field-label">Location</label>
            <input
              className="field-input"
              value={form.seller_location}
              onChange={(e) => set("seller_location", e.target.value)}
              placeholder="e.g. Tirupur, Tamil Nadu"
            />
          </div>
          <div data-error={!!errors.seller_phone}>
            <label className="field-label">
              Phone <span className="text-magenta">*</span>
            </label>
            <input
              type="tel"
              inputMode="tel"
              className={`field-input ${errClass("seller_phone")}`}
              value={form.seller_phone}
              onChange={(e) => set("seller_phone", e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
            {errors.seller_phone && (
              <p className="mt-1 text-sm text-magenta">{errors.seller_phone}</p>
            )}
          </div>
          <div>
            <label className="field-label">WhatsApp Number</label>
            <input
              type="tel"
              inputMode="tel"
              className="field-input"
              value={form.seller_whatsapp}
              onChange={(e) => set("seller_whatsapp", e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
          </div>
        </div>
      </Section>

      {serverError && (
        <div className="rounded-lg border border-magenta/30 bg-magenta/5 px-4 py-3 text-sm font-medium text-magenta">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full text-base"
      >
        {submitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            Uploading…
          </>
        ) : (
          "Submit Product"
        )}
      </button>
      <p className="pb-2 text-center text-xs text-slate/60">
        Fields marked <span className="text-magenta">*</span> are required.
      </p>
    </form>
  );
}
