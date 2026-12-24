// Mirrors the admin part of portal-backend/api/openapi.yaml.
import type { ArticleBodyData } from "./api.types";

export type Role = "SUPER_ADMIN" | "BRAND_ADMIN" | "EDITOR" | "AUTHOR";
export type ArticleStatus = "DRAFT" | "REVIEW" | "PUBLISHED";
/** List filter only: PUBLISHED with a publication time in the future. */
export type StatusFilter = ArticleStatus | "SCHEDULED";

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
  body?: ArticleBodyData;
  coverImageUrl?: string;
  categorySlug: string;
  categoryName: string;
  keywords: string[];
  sourceName: string;
  sourceUrl: string;
  coverCredit: string;
  authorId?: string;
  authorName: string;
  featured: boolean;
  headline: boolean;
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

export interface Member {
  id: string;
  email: string;
  name: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  url: string;
  filename: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  width: number;
  height: number;
  createdAt: string;
}

export interface MediaPage {
  items: MediaItem[];
  total: number;
  page: number;
  limit: number;
}

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super admin",
  BRAND_ADMIN: "Admin brand",
  EDITOR: "Editor",
  AUTHOR: "Penulis",
};

export const STATUS_LABEL: Record<ArticleStatus, string> = {
  DRAFT: "Draf",
  REVIEW: "Menunggu tinjauan",
  PUBLISHED: "Terbit",
};

export const canPublish = (role: Role) => role !== "AUTHOR";
