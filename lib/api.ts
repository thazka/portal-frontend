import type { Article, ArticlePage, ArticleSummary, Brand, Category } from "@/types/api.types";

const API_URL = process.env.API_URL ?? "http://localhost:8080";
const REVALIDATE_SECONDS = 60;

/**
 * Cache tags. `site` is the brand slug. Every cached fetch carries its tags so a publish in one
 * brand only invalidates that brand (POST /api/revalidate with these exact tags).
 *   b:{site}           brand and categories
 *   b:{site}:list      every article list (home, category pages, sitemap)
 *   b:{site}:cat:{c}   article list of one category
 *   b:{site}:a:{slug}  one article
 */
export const tags = {
  brand: (site: string) => `b:${site}`,
  list: (site: string) => `b:${site}:list`,
  category: (site: string, category: string) => `b:${site}:cat:${category}`,
  article: (site: string, slug: string) => `b:${site}:a:${slug}`,
};

async function get<T>(path: string, cacheTags: string[]): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: cacheTags },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

const brandPath = (site: string) => `/v1/brands/${encodeURIComponent(site)}`;

export function getBrand(site: string): Promise<Brand | null> {
  return get<Brand>(brandPath(site), [tags.brand(site)]);
}

export async function getCategories(site: string): Promise<Category[]> {
  const res = await get<{ items: Category[] }>(`${brandPath(site)}/categories`, [tags.brand(site)]);
  return res?.items ?? [];
}

export async function getArticles(
  site: string,
  opts: { category?: string; featured?: boolean; headline?: boolean; page?: number; limit?: number } = {},
): Promise<ArticlePage> {
  const query = new URLSearchParams();
  if (opts.category) query.set("category", opts.category);
  if (opts.featured) query.set("featured", "true");
  if (opts.headline) query.set("headline", "true");
  if (opts.page) query.set("page", String(opts.page));
  if (opts.limit) query.set("limit", String(opts.limit));
  const qs = query.toString();

  const cacheTags = [tags.list(site)];
  if (opts.category) cacheTags.push(tags.category(site, opts.category));

  const res = await get<ArticlePage>(`${brandPath(site)}/articles${qs ? `?${qs}` : ""}`, cacheTags);
  return res ?? { items: [], total: 0, page: 1, limit: opts.limit ?? 12 };
}

/** Every published article, newest first, read in pages of the API's maximum size. For sitemaps. */
export async function getAllArticles(site: string): Promise<ArticleSummary[]> {
  const limit = 100;
  const all: ArticleSummary[] = [];
  // 490 pages keeps the sitemap under the 50,000 URL limit, with room for the home and category pages.
  for (let page = 1; page <= 490; page++) {
    const res = await getArticles(site, { page, limit });
    all.push(...res.items);
    if (res.items.length < limit || all.length >= res.total) break;
  }
  return all;
}

export function getArticle(site: string, slug: string): Promise<Article | null> {
  return get<Article>(`${brandPath(site)}/articles/${encodeURIComponent(slug)}`, [tags.article(site, slug)]);
}
