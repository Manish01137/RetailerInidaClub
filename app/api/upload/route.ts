import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, PRODUCT_BUCKET } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const MAX_IMAGES = 6;
const MAX_SIZE = 8 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const raw = formData.get("data");
    if (typeof raw !== "string") {
      return NextResponse.json({ error: "Missing product data." }, { status: 400 });
    }

    const data = JSON.parse(raw);

    // Server-side validation of required fields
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
      return NextResponse.json({ error: "Seller phone is required." }, { status: 400 });
    }

    const files = formData.getAll("images").filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: "At least one image is required." }, { status: 400 });
    }
    if (files.length > MAX_IMAGES) {
      return NextResponse.json({ error: `Maximum ${MAX_IMAGES} images allowed.` }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const folder = crypto.randomUUID();
    const imageUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: "Only image files are allowed." }, { status: 400 });
      }
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: "Each image must be under 8MB." }, { status: 400 });
      }
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${folder}/${Date.now()}-${i}.${ext || "jpg"}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_BUCKET)
        .upload(path, buffer, {
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) {
        return NextResponse.json(
          { error: `Image upload failed: ${uploadError.message}` },
          { status: 500 }
        );
      }
      const { data: pub } = supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(path);
      imageUrls.push(pub.publicUrl);
    }

    const insertRow = {
      product_name: data.product_name,
      style_no: data.style_no ?? null,
      brand: data.brand ?? null,
      price: Number(data.price),
      moq: Number(data.moq),
      colors: Array.isArray(data.colors) ? data.colors : [],
      sizes: Array.isArray(data.sizes) ? data.sizes : [],
      fabric: data.fabric ?? null,
      fit: data.fit ?? null,
      description: data.description ?? null,
      dispatch_time: data.dispatch_time ?? null,
      shipping_info: data.shipping_info ?? null,
      pieces_per_box:
        data.pieces_per_box === null || data.pieces_per_box === undefined
          ? null
          : Number(data.pieces_per_box),
      mixed_sizes_available: !!data.mixed_sizes_available,
      gst_bill_available: !!data.gst_bill_available,
      seller_name: data.seller_name ?? null,
      seller_location: data.seller_location ?? null,
      seller_phone: data.seller_phone,
      seller_whatsapp: data.seller_whatsapp ?? null,
      image_urls: imageUrls,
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
