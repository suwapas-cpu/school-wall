/** School Wall mark: tilted 5-space notice board, biggest space always Amber. Colours follow light/dark theme. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g transform="translate(50 50) rotate(-9) scale(.86) translate(-50 -50)">
        <rect x="6" y="6" width="56" height="56" rx="7" fill="#F2A900" />
        <rect className="l1" x="66" y="6" width="28" height="26" rx="7" />
        <rect className="l2" x="66" y="36" width="28" height="26" rx="7" />
        <rect className="l3" x="6" y="66" width="26" height="28" rx="7" />
        <rect className="l1" x="36" y="66" width="58" height="28" rx="7" />
      </g>
    </svg>
  );
}
