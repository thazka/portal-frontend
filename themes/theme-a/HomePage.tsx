import Link from "next/link";
import { AdSlot } from "@/components/base/AdSlot";
import { CategoryBadge, DateMeta } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import { Ticker } from "@/components/base/Ticker";
import { groupByCategory } from "@/lib/group";
import { takeUnused } from "@/lib/home";
import type { ArticleSummary } from "@/types/api.types";
import type { HomeProps } from "../types";

// Radar Gunbat's look: a fast news desk. Headline strip, then three columns (newest by time, lead, picks).

const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

function Heading({ id, children, href }: { id: string; children: string; href?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t-[3px] border-wn-ink pt-2">
      <h2 id={id} className="text-base font-bold uppercase tracking-wide">
        {children}
      </h2>
      {href && (
        <Link href={href} className="text-xs font-semibold text-wn-red hover:underline">
          Lihat semua
        </Link>
      )}
    </div>
  );
}

function Thumb({ a, className, sizes, priority }: { a: ArticleSummary; className: string; sizes: string; priority?: boolean }) {
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-sm bg-wn-shade ${className}`}>
      <Cover src={a.coverImageUrl} seed={a.slug} art="a" alt="" sizes={sizes} priority={priority} />
    </div>
  );
}

export function HomePage({ brand, articles, picks, headline }: HomeProps) {
  const hero = headline ?? articles[0];
  if (!hero) return <p className="py-10 text-center text-wn-mute">Belum ada berita.</p>;

  // A story shows once per page.
  const used = new Set([hero.id]);
  // The columns are filled before the strip, so a small site still has a complete top of page.
  const newest = takeUnused(articles, used, 7);
  const under = takeUnused(articles, used, 2);
  const popularPicks = takeUnused(picks, used, 5);
  const popular = [...popularPicks, ...takeUnused(articles, used, 5 - popularPicks.length)];
  const strip = takeUnused(articles, used, 5);
  const leadColumns = `${newest.length ? "lg:col-start-2" : "lg:col-start-1"} ${
    newest.length && popular.length ? "" : newest.length || popular.length ? "lg:col-span-2" : "lg:col-span-3"
  }`;
  const feed = takeUnused(articles, used, 8);
  const desks = groupByCategory(articles.filter((a) => !used.has(a.id)))
    .filter((g) => g.items.length >= 2)
    .slice(0, 3)
    .map((g) => ({ ...g, items: g.items.slice(0, 4) }));

  return (
    <div>
      <h1 className="sr-only">
        {brand.name}: {brand.tagline}
      </h1>

      <div className="-mt-4">
        <Ticker
          articles={articles}
          label="Terkini"
          className="overflow-hidden border-b border-wn-line text-sm"
          labelClassName="self-stretch bg-wn-red px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white"
          linkClassName="hover:underline"
          numberClassName="hidden"
        />
      </div>

      {strip.length > 0 && (
      <ul className="scroll-strip mt-4 grid auto-cols-[44%] grid-flow-col gap-4 overflow-x-auto border-b border-wn-line pb-4 sm:auto-cols-[30%] lg:grid-flow-row lg:grid-cols-5">
        {strip.map((a) => (
          <li key={a.id}>
            <Link href={`/berita/${a.slug}`} className="group block">
              <Thumb a={a} className="aspect-video" sizes="(min-width: 1024px) 240px, 44vw" />
              <h3 className="mt-2 line-clamp-3 text-sm font-semibold leading-snug group-hover:underline">{a.title}</h3>
            </Link>
          </li>
        ))}
      </ul>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)_18rem]">
        {/* On phones the lead comes first. */}
        <section aria-labelledby="hero" className={`min-w-0 lg:row-start-1 ${leadColumns}`}>
          <h2 id="hero" className="sr-only">
            Berita utama
          </h2>
          <Link href={`/berita/${hero.slug}`} className="group block">
            {hero.coverImageUrl && <Thumb a={hero} className={popular.length ? "aspect-video" : "aspect-2/1"} sizes="(min-width: 1024px) 660px, 100vw" priority />}
            <h3 className="mt-3 text-balance text-2xl font-bold leading-tight tracking-tight group-hover:underline sm:text-[2rem]">{hero.title}</h3>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-xs">
              <CategoryBadge slug={hero.category.slug} name={hero.category.name} variant="text" />
              <DateMeta iso={hero.publishedAt} className="text-wn-mute" />
            </p>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-wn-mute">{hero.excerpt}</p>
          </Link>
          <ul className="mt-4 grid gap-4 border-t border-wn-line pt-4 sm:grid-cols-2">
            {under.map((a) => (
              <li key={a.id}>
                <Link href={`/berita/${a.slug}`} className="group flex gap-3">
                  {a.coverImageUrl && <Thumb a={a} className="aspect-square w-20 self-start" sizes="80px" />}
                  <h3 className="text-sm font-semibold leading-snug group-hover:underline">{a.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {newest.length > 0 && (
          <section aria-labelledby="newest" className="min-w-0 lg:col-start-1 lg:row-start-1">
            <Heading id="newest">Terbaru</Heading>
            <ul className="divide-y divide-wn-line">
              {newest.map((a) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="group block py-3">
                    <time dateTime={a.publishedAt} className="text-xs font-bold tabular-nums text-wn-red">
                      {clock.format(new Date(a.publishedAt))} WIB
                    </time>
                    <h3 className="mt-1 text-sm font-semibold leading-snug group-hover:underline">{a.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {popular.length > 0 && (
          <aside aria-labelledby="popular" className="min-w-0 lg:col-start-3 lg:row-start-1">
            <Heading id="popular">Berita Pilihan</Heading>
            <ol className="divide-y divide-wn-line">
              {popular.map((a, i) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="group flex gap-3 py-3">
                    <span aria-hidden="true" className="w-6 shrink-0 text-xl font-bold leading-6 tabular-nums text-wn-red">
                      {i + 1}
                    </span>
                    <span className="text-sm font-semibold leading-snug group-hover:underline">{a.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
            <AdSlot size="rectangle" className="mt-4" />
          </aside>
        )}
      </div>

      <AdSlot size="leaderboard" className="mt-8" />

      {(feed.length > 0 || desks.length > 0) && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-labelledby="feed" className="min-w-0">
            <Heading id="feed">Indeks Berita</Heading>
            <ul className="divide-y divide-wn-line">
              {feed.map((a) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="group flex gap-4 py-4">
                    {a.coverImageUrl && <Thumb a={a} className="aspect-4/3 w-32 self-start sm:w-52" sizes="(min-width: 640px) 208px, 128px" />}
                    <div className="min-w-0">
                      <CategoryBadge slug={a.category.slug} name={a.category.name} variant="text" />
                      <h3 className="mt-1 text-base font-bold leading-snug group-hover:underline sm:text-lg">{a.title}</h3>
                      <p className="mt-1 hidden text-sm leading-6 text-wn-mute sm:line-clamp-2">{a.excerpt}</p>
                      <DateMeta iso={a.publishedAt} className="mt-1.5 text-xs text-wn-mute" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="min-w-0 space-y-8">
            {desks.map((g) => (
              <section key={g.slug} aria-labelledby={`cat-${g.slug}`}>
                <Heading id={`cat-${g.slug}`} href={`/kategori/${g.slug}`}>
                  {g.name}
                </Heading>
                <ul className="divide-y divide-wn-line">
                  {g.items.map((a) => (
                    <li key={a.id}>
                      <Link href={`/berita/${a.slug}`} className="group flex gap-3 py-3">
                        {a.coverImageUrl && <Thumb a={a} className="aspect-4/3 w-20 self-start" sizes="80px" />}
                        <h3 className="text-sm font-semibold leading-snug group-hover:underline">{a.title}</h3>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
