import Link from "next/link";
import { badgeBg, badgeText } from "@/lib/badge";
import { Cover, type ArtStyle } from "@/components/base/Cover";
import { Time } from "@/components/base/Time";
import type { ArticleSummary } from "@/types/api.types";

export function ClockIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function DateMeta({ iso, className = "" }: { iso: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <ClockIcon />
      <Time iso={iso} />
    </span>
  );
}

type BadgeVariant = "color" | "yellow" | "text";

export function CategoryBadge({ slug, name, variant = "color", className = "" }: { slug: string; name: string; variant?: BadgeVariant; className?: string }) {
  if (variant === "text") {
    return <span className={`text-xs font-bold uppercase tracking-wide ${badgeText(slug)} ${className}`}>{name}</span>;
  }
  const look = variant === "yellow" ? "bg-[#ffd60a] text-black" : `${badgeBg(slug)} text-white`;
  return <span className={`inline-block rounded-sm px-2 py-0.5 text-[0.6875rem] font-semibold leading-5 ${look} ${className}`}>{name}</span>;
}

interface CardBase {
  a: ArticleSummary;
  /** Heading level of the title. Use "h2" on pages where the cards sit directly under the h1. */
  as?: "h2" | "h3";
  art: ArtStyle;
  sizes: string;
  badge?: BadgeVariant;
  priority?: boolean;
}

/** Photo card with the title laid over a dark gradient. */
export function OverlayCard({
  a,
  as: Heading = "h3",
  art,
  sizes,
  badge = "color",
  priority,
  ratio = "aspect-16/10",
  titleClass = "text-lg font-bold leading-snug",
  radius = "rounded-md",
  showDate = true,
}: CardBase & { ratio?: string; titleClass?: string; radius?: string; showDate?: boolean }) {
  return (
    <article>
      <Link href={`/berita/${a.slug}`} className={`group relative block overflow-hidden bg-black ${radius} ${ratio}`}>
        <Cover src={a.coverImageUrl} seed={a.slug} art={art} alt="" sizes={sizes} priority={priority} />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <CategoryBadge slug={a.category.slug} name={a.category.name} variant={badge} />
          <Heading className={`mt-2 text-balance group-hover:underline ${titleClass}`}>{a.title}</Heading>
          {showDate && <DateMeta iso={a.publishedAt} className="mt-2 text-xs text-white/85" />}
        </div>
      </Link>
    </article>
  );
}

/** Thumbnail on the left, text on the right. */
export function MediaRow({
  a,
  as: Heading = "h3",
  art,
  sizes,
  thumb = "w-24 aspect-square",
  titleClass = "text-sm font-bold leading-snug",
  excerpt = false,
  badge,
  showDate = true,
  dateClass = "text-xs text-neutral-500",
  radius = "rounded-md",
}: CardBase & { thumb?: string; titleClass?: string; excerpt?: boolean; showDate?: boolean; dateClass?: string; radius?: string }) {
  return (
    <article>
      <Link href={`/berita/${a.slug}`} className="group flex gap-4">
        <div className={`relative shrink-0 self-start overflow-hidden ${radius} ${thumb}`}>
          <Cover src={a.coverImageUrl} seed={a.slug} art={art} alt="" sizes={sizes} />
          {badge && badge !== "text" && (
            <span className="absolute bottom-1.5 left-1.5">
              <CategoryBadge slug={a.category.slug} name={a.category.name} variant={badge} />
            </span>
          )}
        </div>
        <div className="min-w-0">
          <Heading className={`text-balance group-hover:underline ${titleClass}`}>{a.title}</Heading>
          {showDate && <DateMeta iso={a.publishedAt} className={`mt-1.5 ${dateClass}`} />}
          {excerpt && <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600">{a.excerpt}</p>}
        </div>
      </Link>
    </article>
  );
}

/** Image on top, badge on the image, title below. */
export function StackCard({
  a,
  as: Heading = "h3",
  art,
  sizes,
  badge = "color",
  ratio = "aspect-3/2",
  titleClass = "text-base font-bold leading-snug",
  dateClass = "text-xs text-neutral-500",
  radius = "rounded-md",
  priority,
}: CardBase & { ratio?: string; titleClass?: string; dateClass?: string; radius?: string }) {
  return (
    <article>
      <Link href={`/berita/${a.slug}`} className="group block">
        <div className={`relative overflow-hidden ${radius} ${ratio}`}>
          <Cover src={a.coverImageUrl} seed={a.slug} art={art} alt="" sizes={sizes} priority={priority} />
          {badge !== "text" && (
            <span className="absolute bottom-2 left-2">
              <CategoryBadge slug={a.category.slug} name={a.category.name} variant={badge} />
            </span>
          )}
        </div>
        <Heading className={`mt-3 text-balance group-hover:underline ${titleClass}`}>{a.title}</Heading>
        <DateMeta iso={a.publishedAt} className={`mt-1.5 ${dateClass}`} />
      </Link>
    </article>
  );
}
