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

/** Numbered headline strip. No script and no animation: it scrolls sideways by touch or wheel. */
export function Ticker({ articles, label, className, labelClassName, linkClassName, numberClassName }: TickerProps) {
  return (
    <div className={`flex items-center gap-4 ${className ?? ""}`}>
      <p className={`shrink-0 ${labelClassName ?? ""}`}>{label}</p>
      <ol className="flex min-w-0 flex-1 gap-x-8 overflow-x-auto whitespace-nowrap py-2.5">
        {articles.slice(0, 5).map((a, i) => (
          <li key={a.id}>
            <Link href={`/berita/${a.slug}`} className={linkClassName}>
              <span className={numberClassName}>#{i + 1}</span> {a.title}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
