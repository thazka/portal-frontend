// Mirrors the admin part of portal-backend/api/openapi.yaml.
import type { Block } from "./api.types";

export type Role = "SUPER_ADMIN" | "BRAND_ADMIN" | "EDITOR" | "AUTHOR";
export type ArticleStatus = "DRAFT" | "REVIEW" | "PUBLISHED";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface AdminArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body?: Block[];
  coverImageUrl?: string;
  categorySlug: string;
  categoryName: string;
  authorId?: string;
  authorName: string;
  status: ArticleStatus;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminArticlePage {
  items: AdminArticle[];
  total: number;
  page: number;
  limit: number;
}

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  DRAFT: "Draf",
  REVIEW: "Menunggu tinjauan",
  PUBLISHED: "Terbit",
};

export const canPublish = (role: Role) => role !== "AUTHOR";
