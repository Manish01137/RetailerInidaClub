"use client";

import { useState } from "react";
import { Product } from "@/lib/types";
import { buildWhatsappMessage } from "@/lib/whatsapp";

export default function WhatsappCopyButton({ product }: { product: Product }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const msg = buildWhatsappMessage(product);
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = msg;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
        copied ? "bg-navy" : "bg-green hover:opacity-90"
      }`}
    >
      {copied ? "✓ Copied!" : "📋 Copy WhatsApp Message"}
    </button>
  );
}
