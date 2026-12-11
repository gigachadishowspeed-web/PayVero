export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-label="PayVero">
      <defs>
        <linearGradient id="pvGrad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#15966A" />
          <stop offset="1" stopColor="#BDE8D3" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="#142B3B" />
      <path
        d="M10 12c4 0 6 3 8 9l1.5 4.5c.8 2.5 2.2 2.5 3 0L30 10"
        fill="none"
        stroke="url(#pvGrad)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
