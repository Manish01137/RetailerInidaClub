"use client";

import { useState } from "react";
import ImageUploader, { LocalImage } from "./ImageUploader";
import TagInput from "./TagInput";
import {
  FIT_OPTIONS,
  SIZE_OPTIONS,
  BUSINESS_TYPE_OPTIONS,
  PRODUCT_BUCKET,
} from "@/lib/types";
import { supabase } from "@/lib/supabaseClient";

type FormState = {
  product_name: string;
  price: string;
  moq: string;
  colors: string[];
  sizes: string[];
  fabric: string;
  fit: string;
  description: string;
  dispatch_time: string;
  shipping_info: string;
  company_name: string;
  city_state: string;
  number: string;
  business_type: string;
  seller_whatsapp: string;
};

const initialState: FormState = {
  product_name: "",
  price: "",
  moq: "",
  colors: [],
  sizes: [],
  fabric: "",
  fit: "",
  description: "",
  dispatch_time: "",
  shipping_info: "Pan India",
  company_name: "",
  city_state: "",
  number: "",
  business_type: "",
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

export default function UploadForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = useState<FormState>(initialState);
  const [images, setImages] = useState<LocalImage[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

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
    else if (!Number.isInteger(Number(form.moq)) || Number(form.moq) <= 0)
      e.moq = "Enter a valid whole number.";
    if (!form.number.trim()) e.number = "Number is required.";
    if (!form.business_type) e.business_type = "Please select a business type.";
    if (images.length === 0) e.images = "Please add at least one image.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) {
      const first = document.querySelector("[data-error='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    setProgress("Preparing upload…");
    try {
      // 1. Ask the server for signed upload URLs (one per image).
      const signRes = await fetch("/api/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files: images.map((i) => ({
            name: i.file.name,
            type: i.file.type,
            size: i.file.size,
          })),
        }),
      });
      const signJson = await signRes.json();
      if (!signRes.ok) throw new Error(signJson.error || "Could not start upload.");

      // 2. Upload each image straight to Supabase Storage, with retries so a
      //    single mobile-network hiccup doesn't fail the whole submission.
      const imageUrls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        const up = signJson.uploads[i];
        setProgress(`Uploading image ${i + 1} of ${images.length}…`);

        let uploaded = false;
        let lastErr = "";
        for (let attempt = 1; attempt <= 3 && !uploaded; attempt++) {
          const { error: upErr } = await supabase.storage
            .from(PRODUCT_BUCKET)
            .uploadToSignedUrl(up.path, up.token, images[i].file, {
              contentType: images[i].file.type || "image/jpeg",
            });
          if (!upErr) {
            uploaded = true;
          } else if (/exist|duplicate/i.test(upErr.message)) {
            // Already there from a previous partial attempt — treat as success.
            uploaded = true;
          } else {
            lastErr = upErr.message;
            if (attempt < 3) await new Promise((r) => setTimeout(r, 700 * attempt));
          }
        }
        if (!uploaded) {
          throw new Error(
            `Image ${i + 1} failed to upload (${lastErr || "network error"}). ` +
              "Please check your connection and try again."
          );
        }
        imageUrls.push(up.publicUrl);
      }

      // 3. Save the product record (small JSON payload).
      setProgress("Saving product…");
      const payload = {
        product_name: form.product_name.trim(),
        price: Number(form.price),
        moq: Number(form.moq),
        colors: form.colors,
        sizes: form.sizes,
        fabric: form.fabric.trim() || null,
        fit: form.fit || null,
        description: form.description.trim() || null,
        dispatch_time: form.dispatch_time.trim() || null,
        shipping_info: form.shipping_info.trim() || null,
        seller_name: form.company_name.trim() || null,
        seller_location: form.city_state.trim() || null,
        seller_phone: form.number.trim(),
        seller_whatsapp: form.seller_whatsapp.trim() || null,
        business_type: form.business_type || null,
        image_urls: imageUrls,
      };

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      onSuccess();
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
      setProgress(null);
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
        <div data-error={!!errors.product_name}>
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
              aria-label="Fit"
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

      {/* Seller Contact */}
      <Section title="Seller Contact Info">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Company Name</label>
            <input
              className="field-input"
              value={form.company_name}
              onChange={(e) => set("company_name", e.target.value)}
              placeholder="Your company / firm name"
            />
          </div>
          <div>
            <label className="field-label">City &amp; State</label>
            <input
              className="field-input"
              value={form.city_state}
              onChange={(e) => set("city_state", e.target.value)}
              placeholder="e.g. Tirupur, Tamil Nadu"
            />
          </div>
          <div data-error={!!errors.number}>
            <label className="field-label">
              Number <span className="text-magenta">*</span>
            </label>
            <input
              type="tel"
              inputMode="tel"
              className={`field-input ${errClass("number")}`}
              value={form.number}
              onChange={(e) => set("number", e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
            {errors.number && (
              <p className="mt-1 text-sm text-magenta">{errors.number}</p>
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
          <div className="sm:col-span-2" data-error={!!errors.business_type}>
            <label className="field-label">
              Business Type <span className="text-magenta">*</span>
            </label>
            <select
              aria-label="Business Type"
              className={`field-input ${errClass("business_type")}`}
              value={form.business_type}
              onChange={(e) => set("business_type", e.target.value)}
            >
              <option value="">Select business type…</option>
              {BUSINESS_TYPE_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            {errors.business_type && (
              <p className="mt-1 text-sm text-magenta">{errors.business_type}</p>
            )}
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
            {progress ?? "Uploading…"}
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
