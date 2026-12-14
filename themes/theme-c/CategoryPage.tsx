import Link from "next/link";
import { CategoryBadge, DateMeta, OverlayCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import type { CategoryProps } from "../types";

export function CategoryPage({ category, articles }: CategoryProps) {
  const [first, ...rest] = articles;
  return (
    <div>
      <header className="border-b border-cs-line">
        <h1 className="-mb-px inline-block border-b-[3px] border-cs-navy pb-2 text-3xl font-bold">{category.name}</h1>
      </header>
      <p className="mt-3 text-sm text-cs-mute">{articles.length} tulisan</p>

      {!first ? (
        <p className="py-10 text-cs-mute">Belum ada tulisan pada kategori ini.</p>
      ) : (
        <>
          <div className="mt-6">
            <OverlayCard as="h2"
              a={first}
              art="c"
              badge="yellow"
              priority
              radius="rounded-none"
              ratio="aspect-4/5 sm:aspect-21/9"
              titleClass="text-2xl font-bold leading-tight sm:text-4xl"
              sizes="(min-width: 1280px) 1216px, 100vw"
            />
          </div>
          <ul className="mt-4 grid gap-x-10 lg:grid-cols-2">
            {rest.map((a) => (
              <li key={a.id} className="border-b border-cs-line py-5">
                <Link href={`/berita/${a.slug}`} className="group flex gap-4">
                  <div className="relative aspect-3/2 w-36 shrink-0 self-start overflow-hidden sm:w-44">
                    <Cover src={a.coverImageUrl} seed={a.slug} art="c" alt="" sizes="176px" />
                  </div>
                  <div className="min-w-0">
                    <CategoryBadge slug={a.category.slug} name={a.category.name} variant="yellow" />
                    <h2 className="mt-2 text-balance text-base font-bold leading-snug group-hover:underline sm:text-lg">{a.title}</h2>
                    <DateMeta iso={a.publishedAt} className="mt-2 text-xs text-cs-mute" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
