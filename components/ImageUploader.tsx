"use client";

import { useCallback, useRef, useState } from "react";
import { compressImage } from "@/lib/imageCompress";

export type LocalImage = {
  id: string;
  file: File;
  url: string; // object URL for preview
};

const MAX_IMAGES = 6;
// Original file cap (before compression). Big phone photos are allowed here
// because we shrink them client-side before upload.
const MAX_SIZE_MB = 25;

export default function ImageUploader({
  images,
  onChange,
  error,
}: {
  images: LocalImage[];
  onChange: (next: LocalImage[]) => void;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [optimizing, setOptimizing] = useState(false);

  const addFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList) return;
      setLocalError(null);
      const incoming = Array.from(fileList);
      const room = MAX_IMAGES - images.length;
      if (incoming.length > room) {
        setLocalError(`You can upload up to ${MAX_IMAGES} images.`);
      }

      setOptimizing(true);
      const accepted: LocalImage[] = [];
      for (const file of incoming.slice(0, Math.max(0, room))) {
        if (!file.type.startsWith("image/")) {
          setLocalError("Only image files are allowed.");
          continue;
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
          setLocalError(`Each image must be under ${MAX_SIZE_MB}MB.`);
          continue;
        }
        // Shrink before storing so previews are light and uploads are fast.
        const compressed = await compressImage(file);
        accepted.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
          file: compressed,
          url: URL.createObjectURL(compressed),
        });
      }
      setOptimizing(false);
      onChange([...images, ...accepted].slice(0, MAX_IMAGES));
    },
    [images, onChange]
  );

  function removeImage(id: string) {
    const target = images.find((i) => i.id === id);
    if (target) URL.revokeObjectURL(target.url);
    onChange(images.filter((i) => i.id !== id));
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
          dragging
            ? "border-saffron bg-saffron/5"
            : "border-slate/25 bg-off-white hover:border-navy/40"
        }`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          className="text-navy"
        >
          <path
            d="M12 16V4m0 0L8 8m4-4 4 4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <p className="mt-2 font-semibold text-navy">
          {optimizing ? "Optimizing images…" : "Tap to upload or drag & drop"}
        </p>
        <p className="mt-1 text-xs text-slate/70">
          Up to {MAX_IMAGES} images · auto-compressed for fast upload
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="group relative aspect-square overflow-hidden rounded-lg border border-slate/15 bg-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={`Preview ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(img.id);
                }}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-navy/80 text-xs font-bold text-white opacity-90 transition hover:bg-magenta"
                aria-label="Remove image"
              >
                ×
              </button>
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 rounded bg-green px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Cover
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {(error || localError) && (
        <p className="mt-2 text-sm font-medium text-magenta">
          {localError || error}
        </p>
      )}
    </div>
  );
}
