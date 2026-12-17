import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticles, getBrand, getCategories } from "@/lib/api";
import { openGraphBase } from "@/lib/seo";
import { getTheme } from "@/themes";

export const revalidate = 60;

// Opt in to on-demand ISR: no page is built ahead of time (the API is not needed at build),
// but every page is cached after its first request and refreshed by `revalidate` and cache tags.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ site: string; category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, category: slug } = await params;
  const [brand, categories] = await Promise.all([getBrand(site), getCategories(site)]);
  const category = categories.find((c) => c.slug === slug);
  if (!brand || !category) return {};

  const title = `Berita ${category.name} Terkini`;
  const description = `Berita ${category.name.toLowerCase()} terbaru hari ini di ${brand.name}: kabar, fakta, dan perkembangan terkini.`;
  const url = `/kategori/${category.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...openGraphBase(brand), type: "website", title, description, url },
  };
}

export default async function CategoryRoute({ params }: Props) {
  const { site, category: slug } = await params;
  const [brand, categories] = await Promise.all([getBrand(site), getCategories(site)]);
  if (!brand) notFound();

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const articles = await getArticles(site, { category: category.slug, limit: 24 });
  const { Category } = getTheme(brand.themeId);

  return <Category brand={brand} category={category} articles={articles.items} />;
}
