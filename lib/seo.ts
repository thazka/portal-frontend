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

/** Cuts text at a word boundary so it fits `max` characters, ending in an ellipsis when it was shortened. */
export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = cut.lastIndexOf(" ");
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,;:–-]+$/, "")}…`;
}

/** Search results show about 60 characters of a title and 155 of a description. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** Page title with the brand appended only when both still fit in the visible length. */
export function seoTitle(title: string, brandName: string): string {
  const full = `${title} | ${brandName}`;
  return full.length <= TITLE_MAX ? full : clip(title, TITLE_MAX);
}
