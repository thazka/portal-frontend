import type { Theme } from "../types";
import { ArticlePage } from "./ArticlePage";
import { CategoryPage } from "./CategoryPage";
import { HomePage } from "./HomePage";
import { SiteLayout } from "./SiteLayout";

/** Minimal: single narrow column, serif typography, text-only lists, no images. */
export const themeC: Theme = {
  id: "theme-c",
  Layout: SiteLayout,
  Home: HomePage,
  Category: CategoryPage,
  Article: ArticlePage,
};
