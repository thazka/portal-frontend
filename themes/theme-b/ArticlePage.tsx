import Link from "next/link";
import { ArticleBody } from "@/components/base/ArticleBody";
import { CategoryBadge, DateMeta, MediaRow, OverlayCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import { ShareLinks } from "@/components/base/ShareLinks";
import { readingMinutes } from "@/lib/format";
import { siteOrigin } from "@/lib/seo";
import type { ArticleProps } from "../types";

export function ArticlePage({ brand, article, related }: ArticleProps) {
  const url = `${siteOrigin(brand)}/berita/${article.slug}`;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <article className="min-w-0">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-sm-mute">
          <Link href="/" className="hover:text-sm-red hover:underline">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/kategori/${article.category.slug}`}>
            <CategoryBadge slug={article.category.slug} name={article.category.name} />
          </Link>
        </nav>

        <h1 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{article.title}</h1>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-sm-line py-3 text-sm">
          <p className="flex flex-wrap items-center gap-x-4 text-sm-mute">
            <span>
              Oleh <span className="font-semibold text-sm-ink">{article.authorName}</span>
            </span>
            <DateMeta iso={article.publishedAt} />
            <span>{readingMinutes(article.body)} menit baca</span>
          </p>
          <ShareLinks url={url} title={article.title} className="flex gap-2" linkClassName="block rounded-sm border border-sm-line px-3 py-1.5 text-xs font-semibold hover:border-sm-red hover:bg-sm-red hover:text-white" />
        </div>

        <div className="relative mt-6 aspect-video overflow-hidden rounded-sm">
          <Cover src={article.coverImageUrl} seed={article.slug} art="b" alt={article.title} sizes="(min-width: 1024px) 760px, 100vw" priority />
        </div>

        <ArticleBody
          blocks={article.body}
          className="mt-8 max-w-[70ch]"
          headingClassName="mt-10 text-balance text-2xl font-bold leading-snug"
          paragraphClassName="mt-5 text-lg leading-8 text-neutral-800"
        />
      </article>

      {related.length > 0 && (
        <aside aria-labelledby="related" className="self-start">
          <div className="border-b border-sm-line">
            <h2 id="related" className="-mb-px inline-block border-b-2 border-sm-red pb-2 text-2xl font-bold tracking-tight">
              Baca juga
            </h2>
          </div>
          <div className="mt-5">
            <OverlayCard a={related[0]} art="b" radius="rounded-sm" ratio="aspect-4/3" titleClass="text-base font-bold leading-snug" sizes="(min-width: 1024px) 336px, 100vw" />
          </div>
          <ul className="mt-5 space-y-4">
            {related.slice(1, 5).map((a) => (
              <li key={a.id}>
                <MediaRow a={a} art="b" sizes="80px" thumb="w-20 aspect-square" radius="rounded-sm" titleClass="text-sm font-bold leading-snug" dateClass="text-xs text-sm-mute" />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
