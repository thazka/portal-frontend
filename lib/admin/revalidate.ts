import { updateTag } from "next/cache";
import { tags } from "@/lib/api";

/**
 * Refresh the public pages that show an article. Only this brand's tags are touched, so other brands
 * keep their cache. Server actions only (updateTag): the next visitor gets fresh content immediately.
 */
export function refreshPublic(site: string, articleSlugs: (string | undefined)[], categorySlugs: (string | undefined)[]) {
  updateTag(tags.list(site));
  for (const c of new Set(categorySlugs)) if (c) updateTag(tags.category(site, c));
  for (const s of new Set(articleSlugs)) if (s) updateTag(tags.article(site, s));
}
