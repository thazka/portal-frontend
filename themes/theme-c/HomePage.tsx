import Link from "next/link";
import { CategoryBadge, DateMeta, OverlayCard, StackCard } from "@/components/base/cards";
import { CategoryTabs } from "@/components/base/CategoryTabs";
import { Cover } from "@/components/base/Cover";
import { groupByCategory } from "@/lib/group";
import { takeUnused } from "@/lib/home";
import type { HomeProps } from "../types";

function Heading({ id, children }: { id: string; children: string }) {
  return (
    <div className="border-b border-cs-line">
      <h2 id={id} className="-mb-px inline-block border-b-[3px] border-cs-navy pb-2 text-2xl font-bold">
        {children}
      </h2>
    </div>
  );
}

export function HomePage({ brand, articles, picks }: HomeProps) {
  if (articles.length === 0) return <p className="text-cs-mute">Belum ada tulisan.</p>;

  // A story shows once per page. "Berita Pilihan" takes editor's picks first and is filled up with the newest unseen
  // stories; "Berita Terbaru" gets what is left.
  const used = new Set<string>();
  const hero = takeUnused(articles, used, 6);
  const trendPicks = takeUnused(picks, used, 7);
  const trending = [...trendPicks, ...takeUnused(articles, used, 7 - trendPicks.length)];
  const latest = takeUnused(articles, used, 8);
  const trendTop = trending.slice(0, 3);
  const trendRow = trending.slice(3);
  const groups = groupByCategory(articles).filter((g) => g.items.length >= 2);

  return (
    <div>
      <h1 className="sr-only">
        {brand.name}: {brand.tagline}
      </h1>

      <section aria-labelledby="hero">
        <h2 id="hero" className="sr-only">
          Tulisan utama
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {hero.map((a, i) => (
            <OverlayCard
              key={a.id}
              a={a}
              art="c"
              badge="yellow"
              radius="rounded-none"
              ratio="aspect-16/9"
              priority={i < 2}
              titleClass="text-lg font-bold leading-snug sm:text-xl"
              sizes="(min-width: 640px) 50vw, 100vw"
            />
          ))}
        </div>
      </section>

      {trendTop.length > 0 && (
        <section aria-labelledby="trending" className="mt-14">
          <Heading id="trending">Berita Pilihan</Heading>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {trendTop.map((a) => (
              <OverlayCard key={a.id} a={a} art="c" badge="yellow" radius="rounded-none" ratio="aspect-4/3" titleClass="text-base font-bold leading-snug" sizes="(min-width: 768px) 33vw, 100vw" />
            ))}
          </div>
          <ul className="mt-6 grid gap-x-3 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {trendRow.map((a) => (
              <li key={a.id}>
                <StackCard a={a} art="c" badge="yellow" radius="rounded-none" ratio="aspect-4/3" titleClass="text-sm font-bold leading-snug" dateClass="text-xs text-cs-mute" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {groups.length > 0 && (
        <section className="mt-14">
          <CategoryTabs title="Kategori Pilihan" groups={groups} />
        </section>
      )}

      {latest.length > 0 && (
      <section aria-labelledby="latest" className="mt-14">
        <Heading id="latest">Berita Terbaru</Heading>
        <ul className="grid gap-x-10 lg:grid-cols-2">
          {latest.map((a) => (
            <li key={a.id} className="border-b border-cs-line py-5">
              <Link href={`/berita/${a.slug}`} className="group flex gap-4">
                <div className="relative aspect-3/2 w-36 shrink-0 self-start overflow-hidden sm:w-44">
                  <Cover src={a.coverImageUrl} seed={a.slug} art="c" alt="" sizes="176px" />
                </div>
                <div className="min-w-0">
                  <CategoryBadge slug={a.category.slug} name={a.category.name} variant="yellow" />
                  <h3 className="mt-2 text-balance text-base font-bold leading-snug group-hover:underline sm:text-lg">{a.title}</h3>
                  <p className="mt-2 text-xs text-cs-mute">
                    <span className="font-semibold uppercase">Oleh {a.authorName}</span> · <DateMeta iso={a.publishedAt} />
                  </p>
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
