import { getBrand } from "@/lib/api";
import { siteOrigin } from "@/lib/seo";

export const revalidate = 3600;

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

  const body = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteOrigin(brand)}/sitemap.xml\nSitemap: ${siteOrigin(brand)}/news-sitemap.xml\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
