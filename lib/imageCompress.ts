/**
 * Client-side image compression. Resizes to a max dimension and re-encodes
 * as JPEG so phone photos (often 3–12 MB) shrink to a few hundred KB before
 * upload — dramatically faster and more reliable on mobile data.
 *
 * Falls back to the original file if the browser can't decode it (e.g. HEIC).
 */

async function loadDrawable(
  file: File
): Promise<{ src: CanvasImageSource; width: number; height: number; close?: () => void }> {
  // Prefer createImageBitmap (respects EXIF orientation where supported).
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      } as ImageBitmapOptions);
      return {
        src: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      /* fall through to <img> */
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    return {
      src: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

export async function compressImage(
  file: File,
  maxSide = 1600,
  quality = 0.82
): Promise<File> {
  if (!file.type.startsWith("image/")) return file;

  let drawable;
  try {
    drawable = await loadDrawable(file);
  } catch {
    return file; // undecodable (e.g. HEIC) → upload original
  }

  try {
    const { src, width, height, close } = drawable;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(src, 0, 0, w, h);
    close?.();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (!blob || blob.size === 0) return file;
    // Keep whichever is smaller (compression can occasionally inflate tiny PNGs).
    if (blob.size >= file.size && scale === 1) return file;

    const name = file.name.replace(/\.[^./\\]+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg", lastModified: Date.now() });
  } catch {
    return file;
  }
}
