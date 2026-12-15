import Link from "next/link";
import { CategoryBadge, DateMeta, MediaRow, OverlayCard, StackCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import { Ticker } from "@/components/base/Ticker";
import { groupByCategory } from "@/lib/group";
import { takeUnused } from "@/lib/home";
import type { HomeProps } from "../types";

function Heading({ id, children }: { id: string; children: string }) {
  return (
    <div className="border-b border-wn-line">
      <h2 id={id} className="-mb-px inline-block border-b-2 border-wn-red pb-2 text-xl font-semibold">
        {children}
      </h2>
    </div>
  );
}

export function HomePage({ brand, articles, picks }: HomeProps) {
  const [hero, ...rest] = articles;
  if (!hero) return <p className="py-10 text-center text-wn-mute">Belum ada berita.</p>;

  // A story shows once per page. Editor's picks are taken first, the newest lists next, and whatever is left fills
  // up "Berita Pilihan".
  const strip = rest.slice(0, 4);
  const used = new Set([hero.id, ...strip.map((a) => a.id)]);
  const popularPicks = takeUnused(picks, used, 5);
  const groups = groupByCategory(articles.filter((a) => !used.has(a.id)))
    .filter((g) => g.items.length >= 3)
    .slice(0, 2)
    .map((g) => ({ ...g, items: g.items.slice(0, 3) }));
  groups.forEach((g) => g.items.forEach((a) => used.add(a.id)));
  const latest = takeUnused(articles, used, 6);
  const popular = [...popularPicks, ...takeUnused(articles, used, 5 - popularPicks.length)];
  const newest = takeUnused(articles, used, 5);
  const hasAside = popular.length > 0 || newest.length > 0; // a small site has nothing new left for the sidebar

  return (
    <div>
      <h1 className="sr-only">
        {brand.name}: {brand.tagline}
      </h1>

      <Ticker
        articles={articles}
        label="Terkini"
        className="overflow-hidden rounded-md bg-wn-black pr-4 text-sm text-white"
        labelClassName="self-stretch bg-wn-red px-4 py-2 text-xs font-bold uppercase tracking-wider"
        linkClassName="hover:underline"
        numberClassName="font-semibold text-red-400"
      />

      <div className={`mt-6 grid gap-10 ${hasAside ? "lg:grid-cols-[minmax(0,1fr)_21rem]" : ""}`}>
        <div className="min-w-0 space-y-12">
          <section aria-labelledby="hero">
            <h2 id="hero" className="sr-only">
              Berita utama
            </h2>
            <OverlayCard
              a={hero}
              art="a"
              priority
              ratio="aspect-4/5 sm:aspect-16/10 lg:aspect-auto lg:h-128"
              titleClass="text-2xl font-semibold leading-tight sm:text-4xl"
              sizes="(min-width: 1024px) 66vw, 100vw"
            />
            <ul className="mt-3 grid grid-cols-2 gap-3 rounded-md border border-wn-line p-3 sm:grid-cols-4">
              {strip.map((a) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="group block">
                    <div className="relative aspect-4/3 overflow-hidden rounded">
                      <Cover src={a.coverImageUrl} seed={a.slug} art="a" alt="" sizes="(min-width: 1024px) 15vw, 45vw" />
                    </div>
                    <p className="mt-2 line-clamp-3 text-xs font-medium leading-5 group-hover:underline">{a.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {groups.map((g, gi) => (
            <section key={g.slug} aria-labelledby={`cat-${g.slug}`}>
              <Heading id={`cat-${g.slug}`}>{`Kategori ${g.name}`}</Heading>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                {g.items.map((a) =>
                  gi === 0 ? (
                    <StackCard key={a.id} a={a} art="a" badge="color" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 100vw" titleClass="text-sm font-semibold leading-snug" />
                  ) : (
                    <OverlayCard key={a.id} a={a} art="a" ratio="aspect-3/4" titleClass="text-sm font-semibold leading-snug" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 100vw" />
                  ),
                )}
              </div>
            </section>
          ))}

          {latest.length > 0 && (
            <section aria-labelledby="latest-news">
              <Heading id="latest-news">Berita Terbaru</Heading>
              <ul className="divide-y divide-wn-line">
                {latest.map((a) => (
                  <li key={a.id} className="py-5">
                    <Link href={`/berita/${a.slug}`} className="group flex gap-4 sm:gap-5">
                      <div className="relative aspect-4/3 w-32 shrink-0 self-start overflow-hidden rounded-md sm:w-48">
                        <Cover src={a.coverImageUrl} seed={a.slug} art="a" alt="" sizes="192px" />
                      </div>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-2 text-xs">
                          <CategoryBadge slug={a.category.slug} name={a.category.name} variant="text" />
                          <DateMeta iso={a.publishedAt} className="text-wn-mute" />
                        </p>
                        <h3 className="mt-1.5 text-balance text-base font-semibold leading-snug group-hover:underline sm:text-lg">{a.title}</h3>
                        <p className="mt-2 hidden text-sm leading-6 text-wn-mute sm:line-clamp-3">{a.excerpt}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {hasAside && (
        <aside className="min-w-0 space-y-10">
          {popular.length > 0 && (
          <section aria-labelledby="popular">
            <Heading id="popular">Berita Pilihan</Heading>
            <ol>
              {popular.map((a, i) => (
                <li key={a.id} className="border-b border-wn-line py-4 last:border-b-0">
                  <Link href={`/berita/${a.slug}`} className="group flex gap-4">
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-wn-shade text-base font-medium italic text-wn-mute">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold leading-snug group-hover:underline">{a.title}</h3>
                      <DateMeta iso={a.publishedAt} className="mt-1.5 text-xs text-wn-mute" />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
          )}

          {newest.length > 0 && (
          <section aria-labelledby="newest">
            <Heading id="newest">Berita Terbaru</Heading>
            <ul className="mt-4 space-y-4">
              {newest.map((a) => (
                <li key={a.id}>
                  <MediaRow a={a} art="a" sizes="80px" thumb="w-20 aspect-square" titleClass="text-sm font-semibold leading-snug" dateClass="text-xs text-wn-mute" />
                </li>
              ))}
            </ul>
          </section>
          )}
        </aside>
        )}
      </div>
    </div>
  );
}
