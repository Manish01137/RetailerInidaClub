import Image from "next/image";

export default function Header({
  subtitle,
  right,
}: {
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate/10 bg-off-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="Retailer's Club India logo"
            width={48}
            height={48}
            priority
            className="h-11 w-11 shrink-0 rounded-lg object-contain sm:h-12 sm:w-12"
          />
          <div className="leading-tight">
            <p className="font-heading text-lg font-bold text-navy sm:text-xl">
              Retailer&apos;s Club India
            </p>
            <p className="brand-label text-saffron">
              {subtitle ?? "RCI · Wholesale Portal"}
            </p>
          </div>
        </div>
        {right ? <div className="flex items-center gap-2">{right}</div> : null}
      </div>
      <div className="tricolor-line" />
    </header>
  );
}
