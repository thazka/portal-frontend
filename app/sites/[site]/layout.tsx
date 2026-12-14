import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getArticles, getBrand, getCategories } from "@/lib/api";
import { siteOrigin } from "@/lib/seo";
import { getTheme } from "@/themes";

interface SiteLayoutProps {
  children: ReactNode;
  params: Promise<{ site: string }>;
}

export async function generateMetadata({ params }: Pick<SiteLayoutProps, "params">): Promise<Metadata> {
  const { site } = await params;
  const brand = await getBrand(site);
  if (!brand) return {};

  return {
    metadataBase: new URL(siteOrigin(brand)),
    title: { default: brand.name, template: `%s | ${brand.name}` },
    description: brand.tagline,
    applicationName: brand.name,
    openGraph: { siteName: brand.name, locale: "id_ID", type: "website" },
    robots: { index: true, follow: true },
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
