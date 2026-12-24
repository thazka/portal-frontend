/**
 * The numbers a pager shows: first, last, the current page with its neighbours, and "gap" for what is left
 * out. Always seven entries when there are more than seven pages, so the buttons do not jump around.
 */
export function pageNumbers(page: number, pages: number): (number | "gap")[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pages <= 7) return range(1, pages);
  if (page <= 4) return [...range(1, 5), "gap", pages];
  if (page >= pages - 3) return [1, "gap", ...range(pages - 4, pages)];
  return [1, "gap", page - 1, page, page + 1, "gap", pages];
}
