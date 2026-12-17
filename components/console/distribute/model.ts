import type { Variant } from "@/lib/console/api";
import type { ArticleBodyData } from "@/types/api.types";

export const MAX_BRANDS = 6;

export interface DistributeBrand {
  slug: string;
  name: string;
  host: string;
  /** Public address of the site, or null while it has no domain. */
  origin: string | null;
}

export type Step = "compose" | "review" | "publish";
export type FeaturedMode = "ai" | "all" | "none";
export interface Category {
  slug: string;
  name: string;
}

/** What the editor may still change on a brand's version before saving. */
export interface Draft {
  title: string;
  excerpt: string;
  categorySlug: string;
  authorName: string;
  body: ArticleBodyData;
  warnings: string[];
  /** Show in the picks sections of the home page. */
  featured: boolean;
  featuredReason: string;
  categories: Category[];
}

/** A version that has been stored; it is never sent again, so a retry cannot create a duplicate. */
export interface Saved {
  id: string;
  status: string;
}

export function toDraft(v: Variant, brandName: string, categories: Category[], mode: FeaturedMode): Draft {
  return {
    title: v.title,
    excerpt: v.excerpt,
    categorySlug: categories[0]?.slug ?? "",
    authorName: `Redaksi ${brandName}`,
    body: v.body,
    warnings: v.warnings ?? [],
    featured: mode === "all" || (mode === "ai" && v.featured === true),
    featuredReason: v.featuredReason ?? "",
    categories,
  };
}

/** What still blocks a version from being saved, or null when it is ready. */
export function missing(draft: Draft): string | null {
  if (!draft.title.trim()) return "Judul kosong";
  if (!draft.categorySlug) return "Kategori belum dipilih";
  return null;
}
