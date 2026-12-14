import type { Theme } from "../types";
import { ArticlePage } from "./ArticlePage";
import { CategoryPage } from "./CategoryPage";
import { HomePage } from "./HomePage";
import { SiteLayout } from "./SiteLayout";

/** Classic news portal: centered masthead, dense headline grid, "latest" sidebar. */
export const themeA: Theme = {
  id: "theme-a",
  Layout: SiteLayout,
  Home: HomePage,
  Category: CategoryPage,
  Article: ArticlePage,
};
