import type { CategoryCount } from "@/lib/console/overview";

// Past this many the smallest categories are one row, so the card keeps a readable height.
const SHOWN = 14;

/** Live stories per category, largest first. One hue: the labels carry identity, the colours stay the brands'. */
export function CategoryChart({ categories }: { categories: CategoryCount[] }) {
  if (categories.length === 0) return <p className="py-3 text-center text-sm text-slate-600">Belum ada artikel terbit.</p>;

  // One leftover category is shown by name: folding it would save no room.
  const shown = categories.length > SHOWN + 1 ? SHOWN : categories.length;
  const rest = categories.slice(shown);
  const rows = categories.slice(0, shown);
  if (rest.length > 0) rows.push({ name: `${rest.length} kategori lain`, published: rest.reduce((sum, c) => sum + c.published, 0) });

  const total = rows.reduce((sum, c) => sum + c.published, 0);
  // The folded row is a sum, not a category, so it has no bar and does not set the scale.
  const top = categories[0].published;

  return (
    <ul className="space-y-2.5 text-sm">
      {rows.map((c, i) => {
        const other = i === shown;
        return (
          <li key={other ? "" : c.name} className="grid grid-cols-[7rem_minmax(0,1fr)_5.5rem] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_5.5rem]">
            <span className={`truncate ${other ? "text-slate-500" : "text-slate-700"}`} title={c.name}>{c.name}</span>
            <span aria-hidden="true" className="flex h-3">
              {!other && <span className="rounded-r bg-indigo-500" style={{ width: `${(c.published / top) * 100}%` }} />}
            </span>
            <span className="text-right tabular-nums">
              <span className="font-medium text-slate-900">{c.published.toLocaleString("id-ID")}</span>
              <span className="ml-2 inline-block w-9 text-xs text-slate-500">{Math.round((c.published / total) * 100)}%</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
