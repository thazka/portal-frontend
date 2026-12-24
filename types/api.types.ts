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

/** Legacy flat block, still accepted when reading (the API converts stored bodies to documents). */
export interface Block {
  type: "heading" | "paragraph";
  text: string;
}

export interface DocMark {
  type: string;
  attrs?: Record<string, unknown>;
}

/** A node of the article document (ProseMirror/Tiptap JSON). The API only stores whitelisted node types. */
export interface DocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: DocMark[];
  text?: string;
}

/** What the API returns as `body`; an old client may still see a block list. */
export type ArticleBodyData = DocNode | Block[];

export interface ArticleSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl?: string;
  category: CategoryRef;
  authorName: string;
  /** Marked by an editor as a pick for the home page. */
  featured: boolean;
  /** In the lead spot of the home page. */
  headline: boolean;
  publishedAt: string;
  updatedAt: string;
}

export interface Article extends ArticleSummary {
  keywords?: string[];
  sourceName?: string;
  sourceUrl?: string;
  coverCredit?: string;
  body: ArticleBodyData;
}

export interface ArticlePage {
  items: ArticleSummary[];
  total: number;
  page: number;
  limit: number;
}
