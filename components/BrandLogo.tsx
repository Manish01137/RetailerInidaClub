/**
 * Inline SVG rendition of the RCI mark: a navy hanger above five
 * colored shopping bags. Renders reliably without an image asset.
 *
 * To use your own raster logo instead, drop it at /public/logo.png and
 * swap this component for a <Image src="/logo.png" .../> in the headers.
 */
export default function BrandLogo({
  size = 44,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const bags = ["#F5821F", "#F5A623", "#0F9D45", "#29ABE2", "#E91E63"];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Retailer's Club India logo"
    >
      {/* Hanger */}
      <path
        d="M50 10c-5 0-8 3.5-8 8 0 3 1.8 5 4 6.5L50 28"
        stroke="#0B1F3A"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M50 27 18 46c-2.4 1.4-3.6 3-3.6 5.2V54h71.2v-2.8c0-2.2-1.2-3.8-3.6-5.2L50 27z"
        fill="#0B1F3A"
      />
      {/* Five bags */}
      {bags.map((c, i) => (
        <g key={i}>
          <rect
            x={12 + i * 15.4}
            y={60}
            width={12.4}
            height={15}
            rx={2}
            fill={c}
          />
          <path
            d={`M${14.5 + i * 15.4} 60c0-2.4 1.6-4 3.7-4s3.7 1.6 3.7 4`}
            stroke={c}
            strokeWidth="1.8"
            fill="none"
          />
        </g>
      ))}
    </svg>
  );
}
