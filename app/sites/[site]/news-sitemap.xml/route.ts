import { getArticles, getBrand } from "@/lib/api";
import { siteOrigin, xmlEscape } from "@/lib/seo";

// Google News sitemap: only stories published in the last two days, at most 1,000 (the API returns 100).

export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

const TWO_DAYS = 2 * 24 * 60 * 60 * 1000;

export async function GET(_request: Request, { params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  if (site === "-") return new Response("Not found", { status: 404 });
  const brand = await getBrand(site);
  if (!brand) return new Response("Not found", { status: 404 });

  const { items } = await getArticles(site, { limit: 100 });
  const origin = siteOrigin(brand);
  const since = Date.now() - TWO_DAYS;

  const urls = items
    .filter((a) => a.publishedAt && Date.parse(a.publishedAt) >= since)
    .map(
      (a) =>
        `  <url><loc>${xmlEscape(`${origin}/berita/${a.slug}`)}</loc><news:news>` +
        `<news:publication><news:name>${xmlEscape(brand.name)}</news:name><news:language>${xmlEscape(brand.locale.slice(0, 2))}</news:language></news:publication>` +
        `<news:publication_date>${xmlEscape(a.publishedAt ?? "")}</news:publication_date>` +
        `<news:title>${xmlEscape(a.title)}</news:title></news:news></url>`,
    )
    .join("\n");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n` +
    `${urls}\n</urlset>\n`;

  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
