/** "Pip", a friendly capsule. Colors come from theme variables so it adapts to dark mode. */
export default function BuddyAvatar({ className = "h-9 w-9", mood = "happy" }: { className?: string; mood?: "happy" | "cheer" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <g transform="rotate(-35 24 24)">
        <rect x="14" y="4" width="20" height="40" rx="10" fill="var(--color-white)" stroke="var(--color-indigo-700)" strokeWidth="2" />
        <path d="M14 24 V14 a10 10 0 0 1 20 0 V24 Z" fill="var(--color-indigo-500)" />
        <line x1="14" y1="24" x2="34" y2="24" stroke="var(--color-indigo-700)" strokeWidth="2" />
      </g>
      {/* face */}
      <circle cx="21" cy="27" r="1.8" fill="var(--color-slate-900)" />
      <circle cx="28" cy="23" r="1.8" fill="var(--color-slate-900)" />
      {mood === "cheer" ? (
        <path d="M21 32 q6 5 10 -4" fill="none" stroke="var(--color-slate-900)" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M22 32 q5 3 8 -3" fill="none" stroke="var(--color-slate-900)" strokeWidth="1.8" strokeLinecap="round" />
      )}
      <circle cx="18.5" cy="30.5" r="1.6" fill="var(--color-rose-300)" opacity="0.8" />
      <circle cx="31" cy="26" r="1.6" fill="var(--color-rose-300)" opacity="0.8" />
    </svg>
  );
}
