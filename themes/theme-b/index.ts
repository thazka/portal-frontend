import type { Theme } from "../types";
import { ArticlePage } from "./ArticlePage";
import { CategoryPage } from "./CategoryPage";
import { HomePage } from "./HomePage";
import { SiteLayout } from "./SiteLayout";

/** Magazine: sticky header with pill navigation, full-width hero, bento card grid. */
export const themeB: Theme = {
  id: "theme-b",
  Layout: SiteLayout,
  Home: HomePage,
  Category: CategoryPage,
  Article: ArticlePage,
};
