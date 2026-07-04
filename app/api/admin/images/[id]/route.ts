import { NextResponse } from "next/server";
import JSZip from "jszip";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { isAuthed } from "@/lib/auth";
import { Product } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  if (!isAuthed()) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const product = data as Product;
  const urls = product.image_urls ?? [];
  if (urls.length === 0) {
    return NextResponse.json({ error: "This product has no images." }, { status: 404 });
  }

  const slug =
    product.product_name.replace(/[^a-z0-9]+/gi, "-").toLowerCase().slice(0, 40) ||
    "product";

  const zip = new JSZip();
  const folder = zip.folder(slug) ?? zip;

  await Promise.all(
    urls.map(async (url, i) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const buf = Buffer.from(await res.arrayBuffer());
        const ext = (url.split(".").pop() || "jpg").split(/[?#]/)[0].slice(0, 5);
        folder.file(`${slug}-${i + 1}.${ext || "jpg"}`, buf);
      } catch {
        /* skip unreachable image */
      }
    })
  );

  const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
  const filename = `rci-${slug}-images.zip`;

  return new NextResponse(new Uint8Array(zipBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
