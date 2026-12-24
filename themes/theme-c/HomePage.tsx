import Link from "next/link";
import { AdSlot } from "@/components/base/AdSlot";
import { CategoryBadge, DateMeta, StackCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import { Ticker } from "@/components/base/Ticker";
import { groupByCategory } from "@/lib/group";
import { takeUnused } from "@/lib/home";
import type { HomeProps } from "../types";

function Heading({ id, children, href }: { id: string; children: string; href?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-cs-line">
      <h2 id={id} className="-mb-px border-b-[3px] border-cs-yellow pb-1.5 text-lg font-bold text-cs-navy">
        {children}
      </h2>
      {href && (
        <Link href={href} className="pb-2 text-xs font-medium text-cs-mute hover:text-cs-navy hover:underline">
          Lihat semua
        </Link>
      )}
    </div>
  );
}

export function HomePage({ brand, articles, picks, headline }: HomeProps) {
  const hero = headline ?? articles[0];
  if (!hero) return <p className="text-cs-mute">Belum ada tulisan.</p>;

  // A story shows once per page: the headline and the three under it, then editor's picks, the category blocks,
  // and the latest feed gets what is left.
  const used = new Set([hero.id]);
  const under = takeUnused(articles, used, 3);
  const popularPicks = takeUnused(picks, used, 5);
  const popular = [...popularPicks, ...takeUnused(articles, used, 5 - popularPicks.length)];
  const desks = groupByCategory(articles.filter((a) => !used.has(a.id)))
    .filter((g) => g.items.length >= 3)
    .slice(0, 3)
    .map((g) => ({ ...g, items: g.items.slice(0, 4) }));
  desks.forEach((g) => g.items.forEach((a) => used.add(a.id)));
  const latest = takeUnused(articles, used, 12);

  return (
    <div>
      <h1 className="sr-only">
        {brand.name}: {brand.tagline}
      </h1>

      <div className="-mt-4">
        <Ticker
          articles={articles}
          label="Terkini"
          className="overflow-hidden border-b border-cs-line text-sm"
          labelClassName="self-stretch bg-cs-yellow px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-black"
          linkClassName="hover:underline"
          numberClassName="hidden"
        />
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="hero" className="min-w-0">
          <h2 id="hero" className="sr-only">
            Berita utama
          </h2>
          {/* Headline beside its photo, so the words never sit on the picture. On phones the photo comes first. */}
          <Link href={`/berita/${hero.slug}`} className="group grid gap-4 border-b border-cs-line pb-5 md:grid-cols-5 md:gap-6">
            {hero.coverImageUrl && (
              <div className="relative aspect-3/2 overflow-hidden rounded-sm md:order-2 md:col-span-3">
                <Cover src={hero.coverImageUrl} seed={hero.slug} art="c" alt="" sizes="(min-width: 1024px) 540px, (min-width: 768px) 60vw, 100vw" priority />
              </div>
            )}
            <div className={`min-w-0 ${hero.coverImageUrl ? "md:col-span-2" : "md:col-span-5"}`}>
              <h3 className="text-balance text-2xl font-black leading-[1.15] tracking-tight text-cs-navy group-hover:underline sm:text-[2rem]">{hero.title}</h3>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 text-xs">
                <CategoryBadge slug={hero.category.slug} name={hero.category.name} variant="text" />
                <DateMeta iso={hero.publishedAt} className="text-cs-mute" />
              </p>
              <p className="mt-3 line-clamp-4 text-[0.9375rem] leading-6 text-cs-mute">{hero.excerpt}</p>
            </div>
          </Link>
          <ul className="grid divide-y divide-cs-line border-b border-cs-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {under.map((a) => (
              <li key={a.id} className="py-4 sm:px-4 sm:first:pl-0 sm:last:pr-0">
                <StackCard a={a} art="c" badge="text" ratio="aspect-video" radius="rounded-sm" titleClass="text-[0.9375rem] font-bold leading-snug" dateClass="text-xs text-cs-mute" sizes="(min-width: 640px) 290px, 100vw" />
              </li>
            ))}
          </ul>
        </section>

        {popular.length > 0 && (
          <aside aria-labelledby="popular" className="min-w-0">
            <Heading id="popular">Pilihan Redaksi</Heading>
            <ol className="divide-y divide-cs-line">
              {popular.map((a, i) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="group flex gap-3 py-3">
                    <span aria-hidden="true" className="w-6 shrink-0 text-xl font-black leading-6 tabular-nums text-cs-mute">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.9375rem] font-bold leading-snug group-hover:underline">{a.title}</span>
                      <span className="mt-1 block text-xs font-semibold text-(--accent)">{a.category.name}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <AdSlot size="rectangle" className="mt-4" />
          </aside>
        )}
      </div>

      <AdSlot size="leaderboard" className="mt-8" />

      {desks.length > 0 && (
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {desks.map((g) => {
            const [first, ...others] = g.items;
            return (
              <section key={g.slug} aria-labelledby={`cat-${g.slug}`} className="min-w-0">
                <Heading id={`cat-${g.slug}`} href={`/kategori/${g.slug}`}>
                  {g.name}
                </Heading>
                <Link href={`/berita/${first.slug}`} className="group mt-3 block">
                  {first.coverImageUrl && (
                    <div className="relative aspect-video overflow-hidden rounded-sm">
                      <Cover src={first.coverImageUrl} seed={first.slug} art="c" alt="" sizes="(min-width: 768px) 400px, 100vw" />
                    </div>
                  )}
                  <h3 className="mt-2 text-base font-bold leading-snug group-hover:underline">{first.title}</h3>
                </Link>
                <ul className="mt-2 divide-y divide-cs-line border-t border-cs-line">
                  {others.map((a) => (
                    <li key={a.id}>
                      <Link href={`/berita/${a.slug}`} className="block py-2.5 text-sm font-medium leading-snug hover:underline">
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {latest.length > 0 && (
        <section aria-labelledby="latest" className="mt-10">
          <Heading id="latest">Berita Terbaru</Heading>
          <ul className="grid gap-x-10 lg:grid-cols-2">
            {latest.map((a) => (
              <li key={a.id} className="border-b border-cs-line py-4">
                <Link href={`/berita/${a.slug}`} className="group flex gap-4">
                  {a.coverImageUrl && (
                    <div className="relative aspect-3/2 w-32 shrink-0 self-start overflow-hidden rounded-sm sm:w-40">
                      <Cover src={a.coverImageUrl} seed={a.slug} art="c" alt="" sizes="160px" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <CategoryBadge slug={a.category.slug} name={a.category.name} variant="text" />
                    <h3 className="mt-1 text-base font-bold leading-snug group-hover:underline">{a.title}</h3>
                    <DateMeta iso={a.publishedAt} className="mt-1.5 text-xs text-cs-mute" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
