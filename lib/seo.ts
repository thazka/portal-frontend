import { brandLogo } from "@/lib/brandLogos";
import { clip } from "@/lib/clip";
import { TITLE_MAX } from "@/lib/homeTitle";
import { plainText } from "@/lib/doc";
import type { Article, Brand, Category } from "@/types/api.types";

/** Public origin of a brand, used for canonical URLs, sitemap and structured data. */
export function siteOrigin(brand: Pick<Brand, "primaryHost">): string {
  const scheme = process.env.PUBLIC_SCHEME ?? "https";
  const port = process.env.PUBLIC_PORT ? `:${process.env.PUBLIC_PORT}` : "";
  return `${scheme}://${brand.primaryHost}${port}`;
}

/** Structured data and social previews need full URLs; covers and logos are stored as paths. */
export function absoluteUrl(brand: Brand, path: string): string {
  return new URL(path, `${siteOrigin(brand)}/`).toString();
}

/** The brand's tagline, or a sentence built from what it publishes when no tagline was filled in. */
export function brandDescription(brand: Brand, categories: Category[] = []): string {
  if (brand.tagline.trim()) return brand.tagline.trim();
  const topics = categories.slice(0, 4).map((c) => c.name.toLowerCase()).join(", ");
  return `Berita terbaru hari ini dari ${brand.name}${topics ? `: ${topics}, dan lainnya` : ""}.`;
}

/** Open Graph fields every page repeats: a page's `openGraph` replaces the layout's instead of merging. */
export function openGraphBase(brand: Brand) {
  const logo = brandLogo(brand.primaryHost);
  return {
    siteName: brand.name,
    locale: "id_ID",
    ...(logo ? { images: [{ url: logo.src, width: logo.width, height: logo.height, alt: brand.name }] } : {}),
  };
}

function organization(brand: Brand) {
  const logo = brandLogo(brand.primaryHost);
  return {
    "@type": "NewsMediaOrganization",
    name: brand.name,
    url: absoluteUrl(brand, "/"),
    ...(logo
      ? { logo: { "@type": "ImageObject", url: absoluteUrl(brand, logo.src), width: logo.width, height: logo.height } }
      : {}),
  };
}

export function websiteJsonLd(brand: Brand, categories: Category[] = []) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brand.name,
    description: brandDescription(brand, categories),
    url: absoluteUrl(brand, "/"),
    inLanguage: brand.locale,
    publisher: organization(brand),
  };
}

/** An article's excerpt, or the start of its text when the writer left the excerpt empty. */
export function articleSummary(article: Article): string {
  return article.excerpt.trim() || clip(plainText(article.body), DESCRIPTION_MAX);
}

export function articleJsonLd(brand: Brand, article: Article) {
  const url = absoluteUrl(brand, `/berita/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: articleSummary(article),
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    inLanguage: brand.locale,
    articleSection: article.category.name,
    ...(article.keywords?.length ? { keywords: article.keywords } : {}),
    author: { "@type": "Person", name: article.authorName },
    publisher: organization(brand),
    ...(article.sourceUrl ? { isBasedOn: article.sourceUrl } : {}),
    ...(article.coverImageUrl ? { image: [absoluteUrl(brand, article.coverImageUrl)] } : {}),
  };
}

export function breadcrumbJsonLd(brand: Brand, article: Article) {
  const trail = [
    { name: brand.name, path: "/" },
    { name: article.category.name, path: `/kategori/${article.category.slug}` },
    { name: article.title, path: `/berita/${article.slug}` },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: absoluteUrl(brand, t.path) })),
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

/** Search results show about 155 characters of a description. */
export const DESCRIPTION_MAX = 155;

export { clip, TITLE_MAX };

/** Page title with the brand appended only when both still fit in the visible length. */
export function seoTitle(title: string, brandName: string): string {
  const full = `${title} | ${brandName}`;
  return full.length <= TITLE_MAX ? full : clip(title, TITLE_MAX);
}
