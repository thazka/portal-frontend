// Mirrors portal-backend/api/openapi.yaml. Replace with generated types once the contract stabilizes.

export interface Brand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  themeId: string;
  locale: string;
  primaryHost: string;
  status: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  position: number;
}

export interface CategoryRef {
  slug: string;
  name: string;
}

export interface Block {
  type: "heading" | "paragraph";
  text: string;
}

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl?: string;
  category: CategoryRef;
  authorName: string;
  publishedAt: string;
  updatedAt: string;
}

export interface Article extends ArticleSummary {
  body: Block[];
}

export interface ArticlePage {
  items: ArticleSummary[];
  total: number;
  page: number;
  limit: number;
}
