import Link from "next/link";
import { AdSlot } from "@/components/base/AdSlot";
import { CategoryBadge, DateMeta, MediaRow, OverlayCard, StackCard } from "@/components/base/cards";
import { groupByCategory } from "@/lib/group";
import { takeUnused } from "@/lib/home";
import type { HomeProps } from "../types";

// Arwan Media's look: a digital magazine. Photo mosaic, a dark picks band, then category features that alternate sides.

function Heading({ id, children, href }: { id: string; children: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-2xl font-bold tracking-tight">
        {children}
      </h2>
      {href && (
        <Link href={href} className="text-sm font-semibold text-sm-red hover:underline">
          Lihat semua
        </Link>
      )}
    </div>
  );
}

export function HomePage({ brand, articles, picks, headline }: HomeProps) {
  const hero = headline ?? articles[0];
  if (!hero) return <p className="py-10 text-center text-sm-mute">Belum ada berita.</p>;

  // A story shows once per page. Editor's picks are taken first, then the category features, then the newest rest.
  const used = new Set([hero.id]);
  const mosaic = takeUnused(articles, used, 2);
  const chosen = takeUnused(picks, used, 4);
  const editors = [...chosen, ...takeUnused(articles, used, 4 - chosen.length)];
  const features = groupByCategory(articles.filter((a) => !used.has(a.id)))
    .filter((g) => g.items.length >= 3)
    .slice(0, 3)
    .map((g) => ({ ...g, items: g.items.slice(0, 4) }));
  features.forEach((g) => g.items.forEach((a) => used.add(a.id)));
  const latest = takeUnused(articles, used, 9);

  return (
    <div>
      <h1 className="sr-only">
        {brand.name}: {brand.tagline}
      </h1>

      <section aria-labelledby="hero" className={`grid gap-1.5 ${mosaic.length ? "lg:grid-cols-[2fr_1fr]" : ""}`}>
        <h2 id="hero" className="sr-only">
          Berita utama
        </h2>
        <OverlayCard
          a={hero}
          art="b"
          priority
          radius="rounded-sm"
          ratio="aspect-4/5 sm:aspect-16/10 lg:aspect-auto lg:h-[30rem]"
          titleClass="text-2xl font-bold leading-tight sm:text-4xl"
          sizes="(min-width: 1024px) 820px, 100vw"
        />
        {mosaic.length > 0 && (
          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
            {mosaic.map((a) => (
              <OverlayCard key={a.id} a={a} art="b" radius="rounded-sm" ratio="aspect-16/10 lg:aspect-auto lg:h-[calc(15rem-0.1875rem)]" titleClass="text-base font-bold leading-snug" sizes="(min-width: 1024px) 410px, (min-width: 640px) 50vw, 100vw" />
            ))}
          </div>
        )}
      </section>

      {editors.length > 0 && (
        <section aria-labelledby="editors" className="mt-8 bg-sm-black px-4 py-6 text-white sm:px-6">
          <h2 id="editors" className="text-2xl font-bold tracking-tight">
            Pilihan Editor
          </h2>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {editors.map((a) => (
              <li key={a.id}>
                <StackCard a={a} art="b" badge="text" ratio="aspect-4/3" radius="rounded-sm" titleClass="text-base font-semibold leading-snug" dateClass="text-xs text-white/70" sizes="(min-width: 1024px) 290px, (min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdSlot size="leaderboard" className="mt-8" />

      {features.map((g, i) => {
        const [first, ...others] = g.items;
        return (
          <section key={g.slug} aria-labelledby={`cat-${g.slug}`} className="mt-10 border-t border-sm-line pt-6">
            <Heading id={`cat-${g.slug}`} href={`/kategori/${g.slug}`}>
              {g.name}
            </Heading>
            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <div className={i % 2 ? "lg:order-2" : ""}>
                <StackCard a={first} art="b" badge="text" ratio="aspect-16/9" radius="rounded-sm" titleClass="text-xl font-bold leading-snug sm:text-2xl" dateClass="text-xs text-sm-mute" sizes="(min-width: 1024px) 608px, 100vw" />
              </div>
              <ul className="divide-y divide-sm-line">
                {others.map((a) => (
                  <li key={a.id} className="py-4 first:pt-0">
                    <MediaRow a={a} art="b" sizes="144px" thumb="w-28 aspect-3/2 sm:w-36" radius="rounded-sm" titleClass="text-base font-bold leading-snug" dateClass="text-xs text-sm-mute" />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      {latest.length > 0 && (
        <section aria-labelledby="latest" className="mt-10 border-t border-sm-line pt-6">
          <Heading id="latest">Artikel Terbaru</Heading>
          <ul className="mt-4 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((a) => (
              <li key={a.id}>
                <Link href={`/berita/${a.slug}`} className="group block">
                  <CategoryBadge slug={a.category.slug} name={a.category.name} variant="text" />
                  <h3 className="mt-1 text-lg font-bold leading-snug group-hover:underline">{a.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-sm-mute">{a.excerpt}</p>
                  <DateMeta iso={a.publishedAt} className="mt-2 text-xs text-sm-mute" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
