import Link from "next/link";
import { ArticleBody } from "@/components/base/ArticleBody";
import { CategoryBadge, DateMeta, StackCard } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import { ShareLinks } from "@/components/base/ShareLinks";
import { readingMinutes } from "@/lib/format";
import { siteOrigin } from "@/lib/seo";
import type { ArticleProps } from "../types";

export function ArticlePage({ brand, article, related }: ArticleProps) {
  const url = `${siteOrigin(brand)}/berita/${article.slug}`;
  return (
    <div>
      <article className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-wn-mute">
          <Link href="/" className="hover:text-wn-red hover:underline">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/kategori/${article.category.slug}`} className="hover:underline">
            <CategoryBadge slug={article.category.slug} name={article.category.name} />
          </Link>
        </nav>

        <h1 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-lg leading-8 text-wn-mute">{article.excerpt}</p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-wn-line py-3 text-sm">
          <p className="flex flex-wrap items-center gap-x-3 text-wn-mute">
            <span>
              Oleh <span className="font-semibold text-wn-ink">{article.authorName}</span>
            </span>
            <DateMeta iso={article.publishedAt} />
            <span>{readingMinutes(article.body)} menit baca</span>
          </p>
          <ShareLinks url={url} title={article.title} className="flex gap-2" linkClassName="block rounded-md border border-wn-line px-3 py-1.5 text-xs font-semibold hover:border-wn-red hover:bg-wn-red hover:text-white" />
        </div>

        <div className="relative mt-6 aspect-video overflow-hidden rounded-md">
          <Cover src={article.coverImageUrl} seed={article.slug} art="a" alt={article.title} sizes="(min-width: 768px) 768px, 100vw" priority />
        </div>

        <ArticleBody
          blocks={article.body}
          className="mt-8"
          headingClassName="mt-10 text-balance text-2xl font-semibold leading-snug"
          paragraphClassName="mt-5 text-[1.0625rem] leading-8 text-wn-ink"
        />
      </article>

      {related.length > 0 && (
        <aside aria-labelledby="related" className="mt-16">
          <div className="border-b border-wn-line">
            <h2 id="related" className="-mb-px inline-block border-b-2 border-wn-red pb-2 text-xl font-semibold">
              Berita terkait
            </h2>
          </div>
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.slice(0, 4).map((a) => (
              <li key={a.id}>
                <StackCard a={a} art="a" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" titleClass="text-sm font-semibold leading-snug" dateClass="text-xs text-wn-mute" />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
