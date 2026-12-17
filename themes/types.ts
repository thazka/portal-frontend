import type { ReactNode } from "react";
import type { Article, ArticleSummary, Brand, Category } from "@/types/api.types";

// A theme is code: it only decides how the same data is laid out.
// Brands (data) pick a theme through brand.themeId; adding a brand never requires a new theme.

export interface LayoutProps {
  brand: Brand;
  categories: Category[];
  /** Newest articles, for footers and sidebars of the shared frame. */
  latest: ArticleSummary[];
  children: ReactNode;
}

export interface HomeProps {
  brand: Brand;
  categories: Category[];
  /** The newest published articles. */
  articles: ArticleSummary[];
  /** Articles an editor marked as picks, newest first (may be empty). */
  picks: ArticleSummary[];
  /** The story an editor put in the lead spot; without one the newest leads. */
  headline?: ArticleSummary;
}

export interface CategoryProps {
  brand: Brand;
  category: Category;
  articles: ArticleSummary[];
}

export interface ArticleProps {
  brand: Brand;
  article: Article;
  related: ArticleSummary[];
}

export interface Theme {
  id: string;
  Layout: (props: LayoutProps) => ReactNode;
  Home: (props: HomeProps) => ReactNode;
  Category: (props: CategoryProps) => ReactNode;
  Article: (props: ArticleProps) => ReactNode;
}
