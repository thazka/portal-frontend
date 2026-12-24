import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getArticles, getBrand, getCategories } from "@/lib/api";
import { brandDescription, openGraphBase, siteOrigin } from "@/lib/seo";
import { getTheme } from "@/themes";

interface SiteLayoutProps {
  children: ReactNode;
  params: Promise<{ site: string }>;
}

export async function generateMetadata({ params }: Pick<SiteLayoutProps, "params">): Promise<Metadata> {
  const { site } = await params;
  const brand = await getBrand(site);
  if (!brand) return {};
  const categories = await getCategories(site);

  return {
    metadataBase: new URL(siteOrigin(brand)),
    title: { default: brand.name, template: `%s | ${brand.name}` },
    description: brandDescription(brand, categories),
    applicationName: brand.name,
    publisher: brand.name,
    openGraph: { ...openGraphBase(brand), type: "website" },
    // Large image previews are what Google Discover and News cards need.
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

export default async function BrandLayout({ children, params }: SiteLayoutProps) {
  const { site } = await params;
  const brand = await getBrand(site);
  if (!brand) notFound();

  const [categories, recent] = await Promise.all([getCategories(site), getArticles(site, { limit: 5 })]);
  const { Layout } = getTheme(brand.themeId);

  return (
    <Layout brand={brand} categories={categories} latest={recent.items}>
      {children}
    </Layout>
  );
}
