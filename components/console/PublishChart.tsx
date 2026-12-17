"use client";

import { useState } from "react";

export interface ChartSeries {
  name: string;
  color: string;
  values: number[];
}

/** Stories published per day, one stacked column a day, one colour per brand. */
export function PublishChart({ labels, series }: { labels: string[]; series: ChartSeries[] }) {
  const [active, setActive] = useState<number | null>(null);
  const totals = labels.map((_, i) => series.reduce((sum, s) => sum + s.values[i], 0));
  // Round the axis up to a multiple of 4 so every gridline is a whole number.
  const top = Math.max(4, Math.ceil(Math.max(...totals) / 4) * 4);

  return (
    <div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: s.color }} />
            {s.name}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-2" onMouseLeave={() => setActive(null)}>
        <div aria-hidden="true" className="relative h-48 w-6 shrink-0 text-right text-[0.6875rem] tabular-nums text-slate-400">
          {[1, 0.5, 0].map((f) => (
            <span key={f} className="absolute right-0 translate-y-1/2" style={{ bottom: `${f * 100}%` }}>{top * f}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-48">
            {[1, 0.5, 0].map((f) => (
              <span key={f} aria-hidden="true" className="absolute inset-x-0 border-t border-slate-100" style={{ bottom: `${f * 100}%` }} />
            ))}
            <div className="relative flex h-full">
              {labels.map((label, i) => (
                <div
                  key={label}
                  tabIndex={0}
                  role="img"
                  aria-label={`${label}: ${totals[i]} artikel terbit`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className={`relative flex h-full min-w-0 flex-1 flex-col-reverse items-center gap-0.5 rounded-md focus-visible:outline-2 focus-visible:outline-indigo-600 ${active === i ? "bg-slate-100/80" : ""}`}
                >
                  {series.map((s) =>
                    s.values[i] > 0 ? (
                      <span key={s.name} className="w-3/5 max-w-6 shrink-0 last:rounded-t" style={{ height: `${(s.values[i] / top) * 100}%`, background: s.color }} />
                    ) : null,
                  )}
                  {active === i && (
                    <div className={`pointer-events-none absolute top-0 z-10 w-44 rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg ${i < labels.length / 2 ? "left-full ml-1" : "right-full mr-1"}`}>
                      <p className="font-semibold text-slate-900">{label}</p>
                      <ul className="mt-1.5 space-y-1">
                        {series.map((s) => (
                          <li key={s.name} className="flex items-center gap-1.5 text-slate-600">
                            <span className="size-2 rounded-sm" style={{ background: s.color }} />
                            <span className="min-w-0 flex-1 truncate">{s.name}</span>
                            <span className="font-medium tabular-nums text-slate-900">{s.values[i]}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="mt-2 flex text-center text-[0.6875rem] tabular-nums text-slate-500">
            {labels.map((label, i) => (
              <span key={label} className={`min-w-0 flex-1 whitespace-nowrap ${(labels.length - 1 - i) % 2 ? "max-sm:invisible" : ""}`}>
                {label.split(" ")[0]}
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-3 text-xs text-slate-600">
        <summary className="cursor-pointer rounded font-medium text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600">Lihat sebagai tabel</summary>
        <div className="relative mt-2 overflow-x-auto">
          <table className="w-full text-left tabular-nums">
            <thead>
              <tr className="border-b border-slate-200">
                <th scope="col" className="py-1.5 pr-3 font-medium">Tanggal</th>
                {series.map((s) => <th key={s.name} scope="col" className="py-1.5 pr-3 font-medium">{s.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {labels.map((label, i) => (
                <tr key={label} className="border-b border-slate-100">
                  <th scope="row" className="py-1.5 pr-3 font-normal">{label}</th>
                  {series.map((s) => <td key={s.name} className="py-1.5 pr-3">{s.values[i]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
