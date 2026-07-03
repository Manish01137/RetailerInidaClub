"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Login failed.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-off-white px-4">
      <div className="w-full max-w-sm">
        <div className="card text-center">
          <Image
            src="/logo.png"
            alt="Retailer's Club India logo"
            width={120}
            height={120}
            priority
            className="mx-auto h-24 w-24 object-contain"
          />
          <h1 className="mt-3 font-heading text-2xl font-bold text-navy">
            Admin Dashboard
          </h1>
          <p className="brand-label mt-1 text-saffron">Wholesale Portal</p>

          <form onSubmit={submit} className="mt-6 space-y-4 text-left">
            <div>
              <label className="field-label">Admin Password</label>
              <input
                type="password"
                autoFocus
                className="field-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </div>
            {error && (
              <p className="text-sm font-medium text-magenta">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading || !password}
              className="btn-primary w-full"
            >
              {loading ? "Signing in…" : "Login"}
            </button>
          </form>
        </div>
        <div className="mx-auto mt-4 h-[3px] w-24 tricolor-line rounded" />
      </div>
    </div>
  );
}
