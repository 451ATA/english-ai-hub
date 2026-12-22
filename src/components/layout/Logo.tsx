/** The letter A with a teacher's mark across it. The same picture is the icon of the site. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <rect width="64" height="64" rx="19" fill="#1A3FF0" />
      <path d="M17 49 32 14l15 35M23 37h18" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 40c12-7 17 2 26-4s12-6 20-5" fill="none" stroke="#FFD426" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}
