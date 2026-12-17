"use client";

import { useState } from "react";
import { BrandLogo, hasBrandLogo } from "@/components/base/BrandLogo";
import { Icon } from "@/components/ui/icons";
import { buttonClass, cardClass, fieldClass, linkClass } from "@/components/ui/styles";

export interface SiteItem {
  slug: string;
  name: string;
  host: string;
  /** Public address of the site, or null while it has no domain. */
  origin: string | null;
  color: string;
  stats: { published: number; review: number; drafts: number };
}

const PER_PAGE = 6;

/** The sites of the network, searched and paged: there may be hundreds. */
export function SiteList({ sites, className = "" }: { sites: SiteItem[]; className?: string }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();
  const found = q ? sites.filter((s) => `${s.name} ${s.host}`.toLowerCase().includes(q)) : sites;
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = found.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const most = Math.max(1, ...sites.map((s) => s.stats.published));

  return (
    <section aria-labelledby="sites" className={`${cardClass} overflow-hidden ${className}`}>
      <header className="border-b border-slate-100 px-5 py-4">
        <h2 id="sites" className="text-base font-semibold">
          Situs <span className="font-normal tabular-nums text-slate-500">({sites.length})</span>
        </h2>
        {sites.length > PER_PAGE && (
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama atau domain"
            aria-label="Cari situs"
            className={fieldClass}
          />
        )}
      </header>

      {shown.length === 0 ? (
        <p role="status" className="px-5 py-8 text-center text-sm text-slate-600">Tidak ada situs yang cocok.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {shown.map((s) => (
            <li key={s.slug} className="px-5 py-4 transition-colors hover:bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex h-7 items-center gap-2">
                    <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                    {hasBrandLogo(s.host) ? (
                      <>
                        <h3 className="sr-only">{s.name}</h3>
                        <span aria-hidden="true" className="flex min-w-0">
                          <BrandLogo host={s.host} name={s.name} className="h-7 w-auto max-w-full object-contain object-left" />
                        </span>
                      </>
                    ) : (
                      <h3 className="truncate text-sm font-semibold">{s.name}</h3>
                    )}
                  </div>
                  {s.origin ? (
                    <a href={s.origin} target="_blank" rel="noopener noreferrer" className={`${linkClass} inline-flex max-w-full items-center gap-1.5 text-xs`}>
                      <span className="truncate">{s.host}</span>
                      <Icon name="external" className="size-3 shrink-0" />
                      <span className="sr-only">(tab baru)</span>
                    </a>
                  ) : (
                    <p className="text-xs text-amber-800">Belum punya domain</p>
                  )}
                </div>
                <p className="text-right">
                  <span className="block text-2xl font-semibold leading-tight tabular-nums">{s.stats.published}</span>
                  <span className="block text-xs text-slate-500">terbit</span>
                </p>
              </div>

              <div aria-hidden="true" className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full" style={{ width: `${(s.stats.published / most) * 100}%`, background: s.color }} />
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs tabular-nums text-slate-500">{s.stats.review} ditinjau · {s.stats.drafts} draf</p>
                {s.origin && (
                  <a href={`${s.origin}/admin`} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "sm")}>
                    Buka admin
                    <span className="sr-only">{s.name} (tab baru)</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman situs" className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs">
          <button type="button" onClick={() => setPage(current - 1)} disabled={current === 1} className={buttonClass("secondary", "sm")}>Sebelumnya</button>
          <span className="tabular-nums text-slate-600">{current} / {pages}</span>
          <button type="button" onClick={() => setPage(current + 1)} disabled={current === pages} className={buttonClass("secondary", "sm")}>Berikutnya</button>
        </nav>
      )}
    </section>
  );
}
