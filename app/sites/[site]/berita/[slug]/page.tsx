import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/base/JsonLd";
import { getArticle, getArticles, getBrand } from "@/lib/api";
import { DESCRIPTION_MAX, articleJsonLd, articleSummary, breadcrumbJsonLd, clip, openGraphBase, seoTitle } from "@/lib/seo";
import { getTheme } from "@/themes";

export const revalidate = 60;

// Opt in to on-demand ISR: no page is built ahead of time (the API is not needed at build),
// but every page is cached after its first request and refreshed by `revalidate` and cache tags.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ site: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, slug } = await params;
  const article = await getArticle(site, slug);
  if (!article) return {};

  const brand = await getBrand(site);
  if (!brand) return {};
  const description = clip(articleSummary(article), DESCRIPTION_MAX);

  return {
    title: { absolute: seoTitle(article.title, brand.name) },
    description,
    keywords: article.keywords,
    alternates: { canonical: `/berita/${article.slug}` },
    openGraph: {
      ...openGraphBase(brand),
      type: "article",
      title: article.title,
      description,
      url: `/berita/${article.slug}`,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.authorName],
      section: article.category.name,
      tags: article.keywords,
      ...(article.coverImageUrl ? { images: [article.coverImageUrl] } : {}),
    },
    twitter: {
      card: article.coverImageUrl ? "summary_large_image" : "summary",
      title: article.title,
      description,
    },
  };
}

export default async function ArticleRoute({ params }: Props) {
  const { site, slug } = await params;
  const [brand, article] = await Promise.all([getBrand(site), getArticle(site, slug)]);
  if (!brand || !article) notFound();

  const sameCategory = await getArticles(site, { category: article.category.slug, limit: 5 });
  const related = sameCategory.items.filter((a) => a.slug !== article.slug).slice(0, 4);
  const { Article } = getTheme(brand.themeId);

  return (
    <>
      <JsonLd data={articleJsonLd(brand, article)} />
      <JsonLd data={breadcrumbJsonLd(brand, article)} />
      <Article brand={brand} article={article} related={related} />
    </>
  );
}
