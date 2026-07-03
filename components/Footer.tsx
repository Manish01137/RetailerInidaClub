export default function Footer() {
  return (
    <footer className="mt-12">
      <div className="tricolor-line" />
      <div className="mx-auto max-w-6xl px-4 py-6 text-center sm:px-6">
        <p className="brand-label text-slate/70">Retailer&apos;s Club India</p>
        <p className="mt-1 text-xs text-slate/60">
          © {new Date().getFullYear()} RCI · Wholesale B2B Clothing Network ·
          Made in India 🇮🇳
        </p>
      </div>
    </footer>
  );
}
