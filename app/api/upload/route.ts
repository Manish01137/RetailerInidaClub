import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, PRODUCT_BUCKET } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const MAX_IMAGES = 6;

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    // Required fields
    if (!data.product_name || typeof data.product_name !== "string") {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }
    if (!(Number(data.price) > 0)) {
      return NextResponse.json({ error: "A valid price is required." }, { status: 400 });
    }
    if (!(Number.isInteger(Number(data.moq)) && Number(data.moq) > 0)) {
      return NextResponse.json({ error: "A valid MOQ is required." }, { status: 400 });
    }
    if (!data.seller_phone || typeof data.seller_phone !== "string") {
      return NextResponse.json({ error: "Contact number is required." }, { status: 400 });
    }

    // image_urls were uploaded directly to Supabase Storage by the client.
    const imageUrls: unknown = data.image_urls;
    if (!Array.isArray(imageUrls) || imageUrls.length === 0) {
      return NextResponse.json({ error: "At least one image is required." }, { status: 400 });
    }
    if (imageUrls.length > MAX_IMAGES) {
      return NextResponse.json({ error: `Maximum ${MAX_IMAGES} images allowed.` }, { status: 400 });
    }
    // Only accept URLs that live in our own public bucket.
    const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PRODUCT_BUCKET}/`;
    const cleanUrls: string[] = [];
    for (const u of imageUrls) {
      if (typeof u !== "string" || !u.startsWith(prefix)) {
        return NextResponse.json({ error: "Invalid image reference." }, { status: 400 });
      }
      cleanUrls.push(u);
    }

    const supabase = getSupabaseAdmin();
    const insertRow = {
      product_name: data.product_name,
      price: Number(data.price),
      moq: Number(data.moq),
      colors: Array.isArray(data.colors) ? data.colors : [],
      sizes: Array.isArray(data.sizes) ? data.sizes : [],
      fabric: data.fabric ?? null,
      fit: data.fit ?? null,
      description: data.description ?? null,
      dispatch_time: data.dispatch_time ?? null,
      shipping_info: data.shipping_info ?? null,
      seller_name: data.seller_name ?? null,
      seller_location: data.seller_location ?? null,
      seller_phone: data.seller_phone,
      seller_whatsapp: data.seller_whatsapp ?? null,
      business_type: data.business_type ?? null,
      image_urls: cleanUrls,
    };

    const { data: inserted, error: insertError } = await supabase
      .from("products")
      .insert(insertRow)
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: `Could not save product: ${insertError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, id: inserted.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
