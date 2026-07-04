import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, PRODUCT_BUCKET } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const MAX_IMAGES = 6;
const MAX_SIZE = 8 * 1024 * 1024;

type FileMeta = { name?: string; type?: string; size?: number };

// Issues short-lived signed upload URLs so the browser can upload images
// directly to Supabase Storage (bypassing the serverless request-body limit).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const files: FileMeta[] = Array.isArray(body?.files) ? body.files : [];

    if (files.length === 0) {
      return NextResponse.json({ error: "No images to upload." }, { status: 400 });
    }
    if (files.length > MAX_IMAGES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_IMAGES} images allowed.` },
        { status: 400 }
      );
    }
    for (const f of files) {
      if (f.type && !f.type.startsWith("image/")) {
        return NextResponse.json({ error: "Only image files are allowed." }, { status: 400 });
      }
      if (typeof f.size === "number" && f.size > MAX_SIZE) {
        return NextResponse.json({ error: "Each image must be under 8MB." }, { status: 400 });
      }
    }

    const supabase = getSupabaseAdmin();
    const folder = crypto.randomUUID();
    const uploads: { path: string; token: string; publicUrl: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const ext = (files[i].name?.split(".").pop() || "jpg")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 5);
      const path = `${folder}/${Date.now()}-${i}.${ext || "jpg"}`;

      const { data, error } = await supabase.storage
        .from(PRODUCT_BUCKET)
        .createSignedUploadUrl(path);

      if (error || !data) {
        return NextResponse.json(
          { error: `Could not prepare upload: ${error?.message ?? "unknown"}` },
          { status: 500 }
        );
      }
      const { data: pub } = supabase.storage.from(PRODUCT_BUCKET).getPublicUrl(path);
      uploads.push({ path, token: data.token, publicUrl: pub.publicUrl });
    }

    return NextResponse.json({ uploads });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
