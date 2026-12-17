import { api, uploadMedia } from "@/lib/admin/api";
import type { AdminArticle, AdminUser } from "@/types/admin.types";
import type { ArticleBodyData } from "@/types/api.types";

/** A brand as the console sees it. */
export interface ConsoleBrand {
  slug: string;
  name: string;
  tagline: string;
  themeId: string;
  primaryHost: string;
}

/** One rewritten version of the story, for one brand. */
export interface Variant {
  brand: string;
  title: string;
  excerpt: string;
  body: ArticleBodyData;
  warnings: string[];
  /** The model's suggestion to show the story in this brand's picks sections. */
  featured: boolean;
  featuredReason?: string;
}

export interface RewriteResult {
  variants: Variant[];
  failures: { brand: string; message: string }[];
}

export interface RewriteRequest {
  title: string;
  body: unknown;
  brands: string[];
  note?: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

const brandPath = (slug: string) => `/v1/brands/${encodeURIComponent(slug)}`;

export const consoleApi = {
  login: (email: string, password: string, clientIp?: string) =>
    api<{ token: string; expiresAt: string; user: AdminUser }>("POST", "/v1/platform/auth/login", {
      body: { email, password },
      clientIp,
    }),
  me: (token: string) => api<AdminUser>("GET", "/v1/platform/auth/me", { token }),
  logout: (token: string) => api<void>("POST", "/v1/platform/auth/logout", { token }),

  brands: async (token: string) =>
    (await api<{ items: ConsoleBrand[] }>("GET", "/v1/platform/brands", { token })).items,

  rewrite: (token: string, body: RewriteRequest) =>
    api<RewriteResult>("POST", "/v1/platform/distribution/rewrite", { token, body }),

  /** Which versions read too much like each other, by brand. */
  similarity: async (token: string, variants: { brand: string; body: unknown }[]) =>
    (await api<{ warnings: Record<string, string[]> }>("POST", "/v1/platform/distribution/similarity", { token, body: { variants } })).warnings,

  /** Copies the images of `body` that live in brand `from` into brand `to`'s library. */
  importMedia: (token: string, to: string, body: { fromSlug: string; body: unknown; coverImageUrl?: string }) =>
    api<{ body: ArticleBodyData; coverImageUrl: string; copied: number }>("POST", `${brandPath(to)}/admin/media/import`, {
      token,
      body,
    }),

  categories: async (token: string, slug: string) =>
    (await api<{ items: { slug: string; name: string }[] }>("GET", `${brandPath(slug)}/categories`, { token })).items,

  createArticle: (token: string, slug: string, body: unknown) =>
    api<AdminArticle>("POST", `${brandPath(slug)}/admin/articles`, { token, body }),

  uploadMedia,
};
