"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/types";
import Header from "./Header";
import ProductDetailModal from "./ProductDetailModal";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Thumb({ product }: { product: Product }) {
  const url = product.image_urls?.[0];
  if (!url) {
    return (
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy/5 text-xs text-slate/50">
        No img
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={url}
      alt={product.product_name}
      className="h-12 w-12 rounded-lg border border-slate/10 object-cover"
    />
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/products");
        if (res.status === 401) {
          router.refresh();
          return;
        }
        const j = await res.json();
        if (!res.ok) throw new Error(j.error || "Failed to load.");
        if (alive) setProducts(j.products);
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Failed to load.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.product_name, p.seller_name, p.business_type, p.seller_location]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(q))
    );
  }, [products, query]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-off-white">
      <Header
        subtitle="Admin Dashboard"
        right={
          <button onClick={logout} className="btn-outline py-2 text-sm">
            Logout
          </button>
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* controls */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-navy">
              Submitted Products
            </h1>
            <p className="text-sm text-slate/70">
              {loading ? "Loading…" : `${filtered.length} of ${products.length} products`}
            </p>
          </div>
          <a
            href="/api/admin/export"
            className="btn-primary text-sm"
            download
          >
            ⬇ Download All (Excel)
          </a>
        </div>

        {/* search */}
        <div className="mb-5">
          <input
            className="field-input"
            placeholder="Search by product, company, city, or business type…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-magenta/30 bg-magenta/5 px-4 py-3 text-sm font-medium text-magenta">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-slate/60">Loading products…</div>
        ) : filtered.length === 0 ? (
          <div className="card py-16 text-center text-slate/60">
            {products.length === 0
              ? "No products submitted yet."
              : "No products match your search."}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate/10 bg-white shadow-card md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Product</th>
                    <th className="px-4 py-3 font-semibold">Style No</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">MOQ</th>
                    <th className="px-4 py-3 font-semibold">Seller</th>
                    <th className="px-4 py-3 font-semibold">Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, idx) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelected(p)}
                      className={`cursor-pointer border-t border-slate/10 transition hover:bg-saffron/5 ${
                        idx % 2 ? "bg-off-white/50" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Thumb product={p} />
                          <div>
                            <p className="font-semibold text-navy">{p.product_name}</p>
                            {p.business_type && (
                              <p className="text-xs text-slate/60">
                                {p.business_type}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate">{p.style_no || "—"}</td>
                      <td className="px-4 py-3 font-semibold text-navy">
                        ₹{Number(p.price).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-slate">{p.moq}</td>
                      <td className="px-4 py-3 text-slate">
                        {p.seller_name || "—"}
                        {p.seller_location && (
                          <span className="block text-xs text-slate/60">
                            {p.seller_location}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate">{fmtDate(p.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="grid gap-3 md:hidden">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className="card flex items-center gap-3 text-left"
                >
                  <Thumb product={p} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy">
                      {p.product_name}
                    </p>
                    <p className="text-xs text-slate/60">
                      {p.style_no ? `Style ${p.style_no} · ` : ""}
                      {fmtDate(p.created_at)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm">
                      <span className="font-semibold text-navy">
                        ₹{Number(p.price).toLocaleString("en-IN")}
                      </span>
                      <span className="text-slate/70">MOQ {p.moq}</span>
                      {p.seller_name && (
                        <span className="text-slate/70">{p.seller_name}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-navy/40">›</span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>

      {selected && (
        <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
