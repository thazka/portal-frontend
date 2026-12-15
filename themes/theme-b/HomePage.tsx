import Link from "next/link";
import { CategoryBadge, DateMeta, MediaRow, OverlayCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import { Ticker } from "@/components/base/Ticker";
import { groupByCategory } from "@/lib/group";
import { takeUnused } from "@/lib/home";
import type { HomeProps } from "../types";

function Heading({ id, children, accent }: { id: string; children: string; accent?: boolean }) {
  return (
    <div className="border-b border-sm-line">
      <h2 id={id} className={`text-2xl font-bold tracking-tight ${accent ? "-mb-px inline-block border-b-2 border-sm-red pb-2" : "pb-3"}`}>
        {children}
      </h2>
    </div>
  );
}

export function HomePage({ brand, articles, picks }: HomeProps) {
  const [hero, ...rest] = articles;
  if (!hero) return <p className="py-10 text-center text-sm-mute">Belum ada berita.</p>;

  // A story shows once per page. Editor's picks go to the two picks sections first, then "Artikel Terbaru" takes the
  // newest unseen stories, and whatever is left fills up the picks sections.
  const side = rest.slice(0, 5);
  const used = new Set([hero.id, ...side.map((a) => a.id)]);
  const sorotPicks = takeUnused(picks, used, 4);
  const editorPicks = takeUnused(picks, used, 9);
  const latest = takeUnused(articles, used, 6);
  const popular = [...sorotPicks, ...takeUnused(articles, used, 4 - sorotPicks.length)];
  const [featured, ...editorRows] = [...editorPicks, ...takeUnused(articles, used, 9 - editorPicks.length)];
  const topGroup = groupByCategory(articles.filter((a) => !used.has(a.id)))
    .filter((g) => g.items.length >= 3)
    .sort((x, y) => y.items.length - x.items.length)[0];
  topGroup?.items.slice(0, 3).forEach((a) => used.add(a.id));

  return (
    <div>
      <h1 className="sr-only">
        {brand.name}: {brand.tagline}
      </h1>

      <Ticker
        articles={articles}
        label="Breaking News"
        className="overflow-hidden rounded-sm border border-sm-line pr-4 text-sm"
        labelClassName="self-stretch bg-sm-red px-4 py-2 text-xs font-bold uppercase tracking-wide text-white"
        linkClassName="hover:text-sm-red hover:underline"
        numberClassName="font-semibold text-sm-red"
      />

      <section aria-labelledby="hero" className="mt-6 grid gap-6 lg:grid-cols-12">
        <h2 id="hero" className="sr-only">
          Berita utama
        </h2>
        <div className="lg:col-span-7">
          <OverlayCard
            a={hero}
            art="b"
            priority
            ratio="aspect-4/5 sm:aspect-16/10 lg:aspect-auto lg:h-full lg:min-h-[26rem]"
            radius="rounded-sm"
            titleClass="text-2xl font-bold leading-tight sm:text-4xl"
            sizes="(min-width: 1024px) 58vw, 100vw"
          />
        </div>
        <ul className="space-y-4 lg:col-span-5">
          {side.map((a) => (
            <li key={a.id}>
              <MediaRow a={a} art="b" sizes="96px" thumb="w-24 aspect-3/2" radius="rounded-sm" titleClass="text-sm font-bold leading-snug" dateClass="text-xs text-sm-mute" />
            </li>
          ))}
        </ul>
      </section>

      {featured && (
        <section aria-labelledby="editors" className="mt-12">
          <Heading id="editors">Pilihan Editor</Heading>
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            <OverlayCard a={featured} art="b" radius="rounded-sm" ratio="aspect-4/3 lg:aspect-auto lg:h-full lg:min-h-[19rem]" titleClass="text-lg font-bold leading-snug" sizes="(min-width: 1024px) 33vw, 100vw" />
            {[editorRows.slice(0, 4), editorRows.slice(4, 8)].map((col, ci) => (
              <ul key={ci} className="space-y-4">
                {col.map((a) => (
                  <li key={a.id}>
                    <MediaRow a={a} art="b" sizes="64px" thumb="w-16 aspect-square" radius="rounded-sm" titleClass="text-sm font-semibold leading-snug" dateClass="text-xs text-sm-mute" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      )}

      {topGroup && (
        <section aria-labelledby="topcat" className="mt-12">
          <Heading id="topcat">{topGroup.name}</Heading>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {topGroup.items.slice(0, 3).map((a) => (
              <OverlayCard key={a.id} a={a} art="b" radius="rounded-sm" ratio="aspect-16/10" titleClass="text-base font-bold leading-snug" sizes="(min-width: 768px) 33vw, 100vw" />
            ))}
          </div>
        </section>
      )}

      {(latest.length > 0 || popular.length > 0) && (
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
        {latest.length > 0 && (
        <section aria-labelledby="latest" className="min-w-0">
          <Heading id="latest">Artikel Terbaru</Heading>
          <ul className="divide-y divide-sm-line">
            {latest.map((a) => (
              <li key={a.id} className="py-6">
                <Link href={`/berita/${a.slug}`} className="group flex flex-col gap-4 sm:flex-row sm:gap-6">
                  <div className="relative aspect-3/2 w-full shrink-0 self-start overflow-hidden rounded-sm sm:w-56">
                    <Cover src={a.coverImageUrl} seed={a.slug} art="b" alt="" sizes="(min-width: 640px) 224px, 100vw" />
                    <span className="absolute bottom-2 left-2">
                      <CategoryBadge slug={a.category.slug} name={a.category.name} />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-balance text-xl font-bold leading-snug group-hover:underline sm:text-2xl">{a.title}</h3>
                    <DateMeta iso={a.publishedAt} className="mt-2 text-xs text-sm-mute" />
                    <p className="mt-3 line-clamp-3 leading-7 text-neutral-600">{a.excerpt}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        )}

        {popular.length > 0 && (
        <aside aria-labelledby="popular" className={`min-w-0 ${latest.length === 0 ? "lg:col-start-2" : ""}`}>
          <Heading id="popular" accent>
            Pilihan Sorot
          </Heading>
          <div className="mt-5">
            <OverlayCard a={popular[0]} art="b" radius="rounded-sm" ratio="aspect-4/3" titleClass="text-base font-bold leading-snug" sizes="(min-width: 1024px) 336px, 100vw" />
          </div>
          <ul className="mt-5 space-y-4">
            {popular.slice(1).map((a) => (
              <li key={a.id}>
                <MediaRow a={a} art="b" sizes="80px" thumb="w-20 aspect-square" radius="rounded-sm" titleClass="text-sm font-bold leading-snug" dateClass="text-xs text-sm-mute" />
              </li>
            ))}
          </ul>
        </aside>
        )}
      </div>
      )}
    </div>
  );
}
