import Link from "next/link";
import { ArticleBody } from "@/components/base/ArticleBody";
import { CategoryBadge, DateMeta, MediaRow } from "@/components/base/cards";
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
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-cs-mute">
          <Link href="/" className="hover:text-cs-navy hover:underline">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/kategori/${article.category.slug}`}>
            <CategoryBadge slug={article.category.slug} name={article.category.name} variant="yellow" />
          </Link>
        </nav>

        <h1 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{article.title}</h1>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-cs-line py-3 text-sm">
          <p className="flex flex-wrap items-center gap-x-4 text-cs-mute">
            <span>
              Oleh <span className="font-semibold text-cs-ink">{article.authorName}</span>
            </span>
            <DateMeta iso={article.publishedAt} />
            <span>{readingMinutes(article.body)} menit baca</span>
          </p>
          <ShareLinks url={url} title={article.title} className="flex gap-2" linkClassName="block bg-cs-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-cs-navydk" />
        </div>

        <div className="relative mt-6 aspect-video overflow-hidden">
          <Cover src={article.coverImageUrl} seed={article.slug} art="c" alt={article.title} sizes="(min-width: 1024px) 760px, 100vw" priority />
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
          <div className="border-b border-cs-line">
            <h2 id="related" className="-mb-px inline-block border-b-[3px] border-cs-navy pb-2 text-2xl font-bold">
              Berita terkait
            </h2>
          </div>
          <ul className="mt-5 space-y-4">
            {related.slice(0, 5).map((a) => (
              <li key={a.id}>
                <MediaRow a={a} art="c" sizes="96px" thumb="w-24 aspect-3/2" radius="rounded-none" badge="yellow" titleClass="text-sm font-bold leading-snug" dateClass="text-xs text-cs-mute" />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
