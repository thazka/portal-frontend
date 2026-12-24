import type { Variant } from "@/lib/console/api";
import type { Position } from "@/lib/position";
import type { ArticleBodyData } from "@/types/api.types";

export const MAX_BRANDS = 6;

export interface DistributeBrand {
  slug: string;
  name: string;
  host: string;
  /** Public address of the site, or null while it has no domain. */
  origin: string | null;
}

/** A story that the compose step starts with, taken from the material list. */
export interface InitialStory {
  title: string;
  body: ArticleBodyData;
  /** The story's picture, if it has one: `id` names the material it belongs to. */
  photo?: { id: string; url: string };
  /** Who published the story this one starts from. */
  source?: { name: string; url: string };
}

export type Step = "compose" | "review" | "publish";
/** What every new version starts with; "ai" follows the model's suggestion for picks. */
export type PositionMode = "ai" | Position;
export interface Category {
  slug: string;
  name: string;
}

/** What the editor may still change on a brand's version before saving. */
export interface Draft {
  title: string;
  excerpt: string;
  keywords: string[];
  sourceName: string;
  sourceUrl: string;
  coverCredit: string;
  categorySlug: string;
  authorName: string;
  body: ArticleBodyData;
  warnings: string[];
  position: Position;
  featuredReason: string;
  categories: Category[];
}

/** A version that has been stored; it is never sent again, so a retry cannot create a duplicate. */
export interface Saved {
  id: string;
  status: string;
  publishedAt?: string;
}

/** What a version inherits from the story it was written from. */
export interface Origin {
  source?: { name: string; url: string };
  coverCredit: string;
}

export function toDraft(v: Variant, brandName: string, categories: Category[], mode: PositionMode, origin: Origin): Draft {
  return {
    title: v.title,
    excerpt: v.excerpt,
    keywords: v.keywords ?? [],
    sourceName: origin.source?.name ?? "",
    sourceUrl: origin.source?.url ?? "",
    coverCredit: origin.coverCredit,
    categorySlug: categories[0]?.slug ?? "",
    authorName: `Redaksi ${brandName}`,
    body: v.body,
    warnings: v.warnings ?? [],
    position: mode === "ai" ? (v.featured === true ? "featured" : "none") : mode,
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
