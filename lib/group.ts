import type { ArticleSummary } from "@/types/api.types";

export interface CategoryGroup {
  slug: string;
  name: string;
  items: ArticleSummary[];
}

/** Groups articles by category, keeping the order in which each category first appears. */
export function groupByCategory(articles: ArticleSummary[]): CategoryGroup[] {
  const groups = new Map<string, CategoryGroup>();
  for (const a of articles) {
    const g = groups.get(a.category.slug) ?? { slug: a.category.slug, name: a.category.name, items: [] };
    g.items.push(a);
    groups.set(a.category.slug, g);
  }
  return [...groups.values()];
}
