export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 24) / 30} viewBox="0 0 30 24" aria-hidden="true">
      <rect x="0" y="0" width="14" height="7" rx="2" fill="#0047BB" /><rect x="16" y="0" width="14" height="7" rx="2" fill="#0047BB" />
      <rect x="0" y="8.5" width="6" height="7" rx="2" fill="#0047BB" /><rect x="8" y="8.5" width="14" height="7" rx="2" fill="#FFB81C" />
      <rect x="24" y="8.5" width="6" height="7" rx="2" fill="#0047BB" /><rect x="0" y="17" width="14" height="7" rx="2" fill="#0047BB" />
      <rect x="16" y="17" width="14" height="7" rx="2" fill="#0047BB" />
    </svg>
  );
}
