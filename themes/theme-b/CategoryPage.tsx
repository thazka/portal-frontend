import Link from "next/link";
import { CategoryBadge, DateMeta, OverlayCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import type { CategoryProps } from "../types";

export function CategoryPage({ category, articles }: CategoryProps) {
  const [first, ...rest] = articles;
  return (
    <div>
      <header className="border-b border-sm-line">
        <h1 className="pb-3 text-3xl font-bold tracking-tight sm:text-4xl">{category.name}</h1>
      </header>
      <p className="mt-3 text-sm text-sm-mute">{articles.length} artikel</p>

      {!first ? (
        <p className="py-10 text-sm-mute">Belum ada artikel pada kategori ini.</p>
      ) : (
        <>
          <div className="mt-6">
            <OverlayCard as="h2"
              a={first}
              art="b"
              priority
              radius="rounded-sm"
              ratio="aspect-4/5 sm:aspect-21/9"
              titleClass="text-2xl font-bold leading-tight sm:text-4xl"
              sizes="(min-width: 1280px) 1216px, 100vw"
            />
          </div>
          <ul className="mt-4 divide-y divide-sm-line">
            {rest.map((a) => (
              <li key={a.id} className="py-6">
                <Link href={`/berita/${a.slug}`} className="group flex flex-col gap-4 sm:flex-row sm:gap-6">
                  <div className="relative aspect-3/2 w-full shrink-0 self-start overflow-hidden rounded-sm sm:w-64">
                    <Cover src={a.coverImageUrl} seed={a.slug} art="b" alt="" sizes="(min-width: 640px) 256px, 100vw" />
                    <span className="absolute bottom-2 left-2">
                      <CategoryBadge slug={a.category.slug} name={a.category.name} />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-balance text-xl font-bold leading-snug group-hover:underline sm:text-2xl">{a.title}</h2>
                    <DateMeta iso={a.publishedAt} className="mt-2 text-xs text-sm-mute" />
                    <p className="mt-3 line-clamp-3 leading-7 text-neutral-600">{a.excerpt}</p>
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
