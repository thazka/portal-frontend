import { cardClass } from "@/components/ui/styles";
import type { NameCount } from "@/lib/console/report";

const ROWS = 10;

/**
 * Names ranked by published stories. Two of these sit side by side, so every row has the same height and a
 * long list ends in one "others" row: both cards then line up.
 */
export function RankTable({ id, title, noun, items }: { id: string; title: string; noun: string; items: NameCount[] }) {
  const shown = items.length > ROWS ? items.slice(0, ROWS - 1) : items;
  const rest = items.slice(shown.length);
  const rows = rest.length
    ? [...shown, { name: `${rest.length} ${noun.toLowerCase()} lain`, published: rest.reduce((n, i) => n + i.published, 0), total: rest.reduce((n, i) => n + i.total, 0) }]
    : shown;
  const top = Math.max(1, ...shown.map((i) => i.published));

  return (
    <section aria-labelledby={id} className={`${cardClass} overflow-hidden`}>
      <h2 id={id} className="border-b border-slate-100 px-5 py-4 text-base font-semibold">{title}</h2>
      <table className="w-full table-fixed text-sm tabular-nums">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="w-2/5 px-5 py-2.5 text-left font-medium">{noun}</th>
            <th scope="col" className="max-sm:hidden"><span className="sr-only">Perbandingan</span></th>
            <th scope="col" className="w-20 px-3 py-2.5 text-right font-medium">Terbit</th>
            <th scope="col" className="w-20 px-5 py-2.5 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => {
            const others = i === shown.length;
            return (
              <tr key={others ? "" : row.name} className="h-11">
                <th scope="row" title={row.name} className={`truncate px-5 text-left font-normal ${others ? "text-slate-500" : "text-slate-800"}`}>{row.name}</th>
                <td aria-hidden="true" className="max-sm:hidden">
                  {!others && <span className="block h-2 rounded-full bg-indigo-500" style={{ width: `${(row.published / top) * 100}%` }} />}
                </td>
                <td className="px-3 text-right font-medium text-slate-900">{row.published.toLocaleString("id-ID")}</td>
                <td className="px-5 text-right text-slate-500">{row.total.toLocaleString("id-ID")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
