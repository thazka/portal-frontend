import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/base/JsonLd";
import { getArticles, getBrand, getCategories } from "@/lib/api";
import { brandDescription, openGraphBase, websiteJsonLd, TITLE_MAX, clip } from "@/lib/seo";
import { getTheme } from "@/themes";

export const revalidate = 60;

// Opt in to on-demand ISR: no page is built ahead of time (the API is not needed at build),
// but every page is cached after its first request and refreshed by `revalidate` and cache tags.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ site: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site } = await params;
  const brand = await getBrand(site);
  if (!brand) return {};

  // The brand name leads so it survives when a long tagline gets cut off.
  const title = clip(`${brand.name} - ${brand.tagline.trim() || "Berita Terkini Hari Ini"}`, TITLE_MAX);
  const description = brandDescription(brand, await getCategories(site));

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: { ...openGraphBase(brand), type: "website", title, description, url: "/" },
  };
}

export default async function HomeRoute({ params }: Props) {
  const { site } = await params;
  const brand = await getBrand(site);
  if (!brand) notFound();

  const [articles, picks, lead, categories] = await Promise.all([
    // Every story shows once on the home page, so the sections together need about 30 distinct articles.
    getArticles(site, { limit: 40 }),
    getArticles(site, { featured: true, limit: 12 }),
    getArticles(site, { headline: true, limit: 1 }),
    getCategories(site),
  ]);
  const { Home } = getTheme(brand.themeId);

  return (
    <>
      <JsonLd data={websiteJsonLd(brand, categories)} />
      <Home brand={brand} categories={categories} articles={articles.items} picks={picks.items} headline={lead.items[0]} />
    </>
  );
}
