export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="14" fill="var(--logo-bg)" />
      <rect x="18" y="18" width="28" height="28" rx="4" fill="var(--logo-chip)" stroke="var(--copper)" strokeWidth="3" />
      <rect x="26" y="26" width="12" height="12" rx="2" fill="var(--copper)" />
      <path d="M26 10v8M32 10v8M38 10v8M26 46v8M32 46v8M38 46v8M10 26h8M10 32h8M10 38h8M46 26h8M46 32h8M46 38h8" stroke="var(--signal)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
