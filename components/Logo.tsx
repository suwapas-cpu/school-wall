/**
 * School Wall mark: "two schools talking". A big white school-shaped chat bubble
 * (the school you're looking at, amber dot = its news) in front of a smaller slate
 * bubble (the school you compare it with), on a navy app-icon square.
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="sw-logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#24467D" />
          <stop offset="1" stopColor="#13294B" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="23" fill="url(#sw-logo-bg)" />
      <g transform="translate(42.51 12.13) scale(0.44)">
        <path d="M50 20 L78 38 V64 a6 6 0 0 1 -6 6 H72 V80 L60 70 H28 a6 6 0 0 1 -6 -6 V38 Z" fill="#9AA6BD" stroke="#9AA6BD" strokeWidth="5" strokeLinejoin="round" />
      </g>
      <g transform="translate(6.69 15.99) scale(0.78)">
        <path d="M50 20 L78 38 V64 a6 6 0 0 1 -6 6 H44 L32 80 V70 H28 a6 6 0 0 1 -6 -6 V38 Z" fill="#fff" stroke="#1D3A6A" strokeWidth="10" strokeLinejoin="round" />
        <path d="M50 20 L78 38 V64 a6 6 0 0 1 -6 6 H44 L32 80 V70 H28 a6 6 0 0 1 -6 -6 V38 Z" fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="50" cy="50" r="9" fill="#F2A900" />
      </g>
    </svg>
  );
}
