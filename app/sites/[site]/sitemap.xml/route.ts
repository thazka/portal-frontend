import { getArticles, getBrand, getCategories } from "@/lib/api";
import { siteOrigin, xmlEscape } from "@/lib/seo";

// Per-brand sitemap, served at /sitemap.xml of each domain (proxy.ts rewrites it to this route).
// Demo limit: the latest 100 articles. Split into a sitemap index before a brand passes ~50k URLs.

export const revalidate = 300;

// Opt in to on-demand ISR: no page is built ahead of time (the API is not needed at build),
// but every page is cached after its first request and refreshed by `revalidate` and cache tags.
export function generateStaticParams() {
  return [];
}

export async function GET(_request: Request, { params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  // Next prerenders one placeholder segment ("-") at build time. Answer it without the API,
  // so the build never depends on a running backend.
  if (site === "-") return new Response("Not found", { status: 404 });
  const brand = await getBrand(site);
  if (!brand) return new Response("Not found", { status: 404 });

  const [categories, articles] = await Promise.all([getCategories(site), getArticles(site, { limit: 100 })]);
  const origin = siteOrigin(brand);

  const entries: { loc: string; lastmod?: string }[] = [
    { loc: `${origin}/`, lastmod: articles.items[0]?.updatedAt },
    ...categories.map((c) => ({ loc: `${origin}/kategori/${c.slug}` })),
    ...articles.items.map((a) => ({ loc: `${origin}/berita/${a.slug}`, lastmod: a.updatedAt })),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries
      .map(
        (e) =>
          `  <url><loc>${xmlEscape(e.loc)}</loc>${e.lastmod ? `<lastmod>${xmlEscape(e.lastmod)}</lastmod>` : ""}</url>`,
      )
      .join("\n") +
    `\n</urlset>\n`;

  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
