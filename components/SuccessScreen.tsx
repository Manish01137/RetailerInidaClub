export default function SuccessScreen({
  onReset,
}: {
  onReset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="card border-green/30">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green/10">
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="11" fill="#0F9D45" />
            <path
              d="M7 12.5l3.2 3.2L17 9"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="mt-5 font-heading text-2xl font-bold text-navy">
          Thank you!
        </h2>
        <p className="mt-2 text-slate">
          Your product has been{" "}
          <span className="font-semibold text-green">successfully uploaded</span>.
          Our team will review your submission shortly, and if approved, it will
          be posted in the{" "}
          <span className="font-semibold text-navy">
            Retailer&apos;s Club India
          </span>{" "}
          community within{" "}
          <span className="font-semibold text-saffron">48 hours</span>.
        </p>
        <button type="button" onClick={onReset} className="btn-primary mt-6 w-full">
          Submit Another Product
        </button>
      </div>
    </div>
  );
}
