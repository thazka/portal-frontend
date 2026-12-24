import { api } from "@/lib/admin/api";
import { consoleApi, type ConsoleBrand } from "@/lib/console/api";
import type { ArticleStatus } from "@/types/admin.types";

export interface BrandStats {
  published: number;
  review: number;
  approved: number;
  drafts: number;
  /** Latest change to any of the brand's articles. */
  updatedAt?: string;
  /** Stories published on each day of `Overview.days`. */
  daily: number[];
}

export interface RecentArticle {
  id: string;
  brand: string;
  title: string;
  coverImageUrl?: string;
  status: ArticleStatus;
  updatedAt: string;
}

export interface CategoryCount {
  name: string;
  /** Live stories under this name, across all brands. */
  published: number;
}

export type BrandOverview = ConsoleBrand & { stats: BrandStats };

export interface Overview {
  /** YYYY-MM-DD in Jakarta time, oldest first. */
  days: string[];
  brands: BrandOverview[];
  /** Most stories first. */
  categories: CategoryCount[];
  recent: RecentArticle[];
}

type OverviewAnswer = Omit<Overview, "brands"> & { brands: (BrandStats & { slug: string })[] };

/** Two requests however many brands there are: the API does the counting. */
export async function loadOverview(token: string): Promise<Overview> {
  const [brands, data] = await Promise.all([
    consoleApi.brands(token),
    api<OverviewAnswer>("GET", "/v1/platform/overview", { token }),
  ]);
  const stats = new Map(data.brands.map((b) => [b.slug, b]));
  const empty: BrandStats = { published: 0, review: 0, approved: 0, drafts: 0, daily: data.days.map(() => 0) };
  return { days: data.days, categories: data.categories ?? [], recent: data.recent, brands: brands.map((b) => ({ ...b, stats: stats.get(b.slug) ?? empty })) };
}
