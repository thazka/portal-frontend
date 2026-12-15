import Link from "next/link";
import type { ArticleSummary } from "@/types/api.types";

interface TickerProps {
  articles: ArticleSummary[];
  label: string;
  className?: string;
  labelClassName?: string;
  linkClassName?: string;
  numberClassName?: string;
}

// About 0.14 s per character is a comfortable reading speed for a sideways headline strip.
const SECONDS_PER_CHAR = 0.14;
const MIN_SECONDS = 24;

/**
 * Numbered headline strip that drifts sideways like a news marquee. Pure CSS, no script: the list is drawn twice
 * and the track slides by exactly one copy, so the loop has no jump. It pauses while the pointer is over it or a
 * link has keyboard focus. With "reduce motion" it does not move and falls back to a strip that scrolls by touch.
 * The second copy is hidden from assistive technology and from the tab order, so nothing is read or focused twice.
 */
export function Ticker({ articles, label, className, labelClassName, linkClassName, numberClassName }: TickerProps) {
  const items = articles.slice(0, 5);
  const seconds = Math.max(MIN_SECONDS, items.reduce((n, a) => n + a.title.length + 5, 0) * SECONDS_PER_CHAR);

  const list = (copy: "main" | "clone") => (
    <ol
      aria-hidden={copy === "clone" || undefined}
      className={`ticker-list flex shrink-0 gap-x-8 pr-8 whitespace-nowrap py-2.5 ${copy === "clone" ? "ticker-clone" : ""}`}
    >
      {items.map((a, i) => (
        <li key={a.id}>
          <Link href={`/berita/${a.slug}`} tabIndex={copy === "clone" ? -1 : undefined} className={linkClassName}>
            <span className={numberClassName}>#{i + 1}</span> {a.title}
          </Link>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={`flex items-center gap-4 ${className ?? ""}`}>
      <p className={`flex shrink-0 items-center ${labelClassName ?? ""}`}>{label}</p>
      <div className="ticker min-w-0 flex-1 overflow-hidden">
        <div className="ticker-track flex w-max" style={{ animationDuration: `${Math.round(seconds)}s` }}>
          {list("main")}
          {list("clone")}
        </div>
      </div>
    </div>
  );
}
