import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/base/JsonLd";
import { getArticles, getBrand, getCategories } from "@/lib/api";
import { websiteJsonLd } from "@/lib/seo";
import { getTheme } from "@/themes";

export const revalidate = 60;

// Opt in to on-demand ISR: no page is built ahead of time (the API is not needed at build),
// but every page is cached after its first request and refreshed by `revalidate` and cache tags.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ site: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: { canonical: "/" } };
}

export default async function HomeRoute({ params }: Props) {
  const { site } = await params;
  const brand = await getBrand(site);
  if (!brand) notFound();

  const [articles, picks, categories] = await Promise.all([
    // Every story shows once on the home page, so the sections together need about 30 distinct articles.
    getArticles(site, { limit: 40 }),
    getArticles(site, { featured: true, limit: 12 }),
    getCategories(site),
  ]);
  const { Home } = getTheme(brand.themeId);

  return (
    <>
      <JsonLd data={websiteJsonLd(brand)} />
      <Home brand={brand} categories={categories} articles={articles.items} picks={picks.items} />
    </>
  );
}
