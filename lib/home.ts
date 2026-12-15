import type { ArticleSummary } from "@/types/api.types";

/**
 * Takes up to `n` articles from `list` that the page has not shown yet and marks them as shown, so a story
 * never appears twice on one home page. A section that finds nothing left is simply not rendered.
 *
 * The home pages call it in a fixed order: editor's picks first (`picks` is its own query, so an older pick
 * still shows), then the "newest" sections, and last the leftovers that fill up a picks section.
 */
export function takeUnused(list: ArticleSummary[], used: Set<string>, n: number): ArticleSummary[] {
  const out: ArticleSummary[] = [];
  for (const a of list) {
    if (out.length >= n) break;
    if (used.has(a.id)) continue;
    out.push(a);
    used.add(a.id);
  }
  return out;
}
