/** The console's mark: one story fanning out to several sites. */
export function NetworkMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="36" height="36" rx="10" className="fill-slate-900" />
      <path d="M11 18C17 18 17 10 24 10M11 18H24M11 18C17 18 17 26 24 26" fill="none" strokeWidth="1.75" strokeLinecap="round" className="stroke-slate-500" />
      <circle cx="11" cy="18" r="4" className="fill-indigo-400" />
      <circle cx="25" cy="10" r="2.5" className="fill-white" />
      <circle cx="25" cy="18" r="2.5" className="fill-white" />
      <circle cx="25" cy="26" r="2.5" className="fill-white" />
    </svg>
  );
}
