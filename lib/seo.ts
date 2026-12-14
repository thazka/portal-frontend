import type { Article, Brand } from "@/types/api.types";

/** Public origin of a brand, used for canonical URLs, sitemap and structured data. */
export function siteOrigin(brand: Brand): string {
  const scheme = process.env.PUBLIC_SCHEME ?? "https";
  const port = process.env.PUBLIC_PORT ? `:${process.env.PUBLIC_PORT}` : "";
  return `${scheme}://${brand.primaryHost}${port}`;
}

export function websiteJsonLd(brand: Brand) {
  const origin = siteOrigin(brand);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brand.name,
    description: brand.tagline,
    url: `${origin}/`,
    inLanguage: brand.locale,
    publisher: { "@type": "Organization", name: brand.name, url: `${origin}/` },
  };
}

export function articleJsonLd(brand: Brand, article: Article) {
  const origin = siteOrigin(brand);
  const url = `${origin}/berita/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    inLanguage: brand.locale,
    articleSection: article.category.name,
    author: { "@type": "Person", name: article.authorName },
    publisher: { "@type": "Organization", name: brand.name, url: `${origin}/` },
    ...(article.coverImageUrl ? { image: [article.coverImageUrl] } : {}),
  };
}

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
