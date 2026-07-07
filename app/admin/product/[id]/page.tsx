import Link from "next/link";
import { notFound } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { Product } from "@/lib/types";
import Header from "@/components/Header";
import ImageGallery from "@/components/ImageGallery";
import AdminLogin from "@/components/AdminLogin";
import WhatsappCopyButton from "@/components/WhatsappCopyButton";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex flex-col border-b border-slate/10 py-2 sm:flex-row sm:gap-4">
      <dt className="brand-label w-48 shrink-0 text-slate/60">{label}</dt>
      <dd className="text-navy">{value}</dd>
    </div>
  );
}

export default async function ProductDetailRoute({
  params,
}: {
  params: { id: string };
}) {
  if (!isAuthed()) {
    return <AdminLogin />;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error || !data) notFound();
  const p = data as Product;

  return (
    <div className="min-h-screen bg-off-white">
      <Header subtitle="Admin Dashboard" />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link href="/admin" className="btn-outline py-2 text-sm">
            ← Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <WhatsappCopyButton product={p} />
            <a
              href={`/api/admin/images/${p.id}`}
              className="btn-outline py-2 text-sm"
            >
              🖼️ Images (ZIP)
            </a>
            <a
              href={`/api/admin/export/${p.id}`}
              className="btn-primary py-2 text-sm"
            >
              📄 PDF
            </a>
          </div>
        </div>

        <div className="card">
          <h1 className="font-heading text-2xl font-bold text-navy">
            {p.product_name}
          </h1>
          <p className="mt-1 text-sm text-slate/70">
            {p.style_no ? `Style ${p.style_no} · ` : ""}
            Submitted {new Date(p.created_at).toLocaleString("en-IN")}
          </p>

          {p.image_urls && p.image_urls.length > 0 && (
            <div className="mt-4">
              <ImageGallery images={p.image_urls} alt={p.product_name} />
            </div>
          )}

          <dl className="mt-6">
            <Row
              label="Wholesale Price"
              value={`₹${Number(p.price).toLocaleString("en-IN")}`}
            />
            <Row label="MOQ" value={`${p.moq} pcs`} />
            <Row label="Colors" value={p.colors?.join(", ")} />
            <Row label="Sizes" value={p.sizes?.join(", ")} />
            <Row label="Fabric" value={p.fabric} />
            <Row label="Fit" value={p.fit} />
            <Row
              label="Description"
              value={
                p.description ? (
                  <span className="whitespace-pre-line">{p.description}</span>
                ) : undefined
              }
            />
            <Row label="Dispatch Time" value={p.dispatch_time} />
            <Row label="Shipping" value={p.shipping_info} />
            <Row label="Business Type" value={p.business_type} />
            <Row label="Company Name" value={p.seller_name} />
            <Row label="City & State" value={p.seller_location} />
            <Row label="Number" value={p.seller_phone} />
            <Row label="WhatsApp" value={p.seller_whatsapp} />
          </dl>
        </div>
      </main>
    </div>
  );
}
