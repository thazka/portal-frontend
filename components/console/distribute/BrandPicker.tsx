"use client";

import { useState } from "react";
import { errorClass, fieldClass, labelClass } from "@/components/ui/styles";
import { MAX_BRANDS, type DistributeBrand } from "./model";

/** Enough to browse; anything further is found by searching, so hundreds of brands stay quick. */
const SHOWN = 50;

/** Searchable target list. The chosen slugs are sent from state, so a search can never drop a chosen brand. */
export function BrandPicker({
  brands,
  chosen,
  onToggle,
  error,
}: {
  brands: DistributeBrand[];
  chosen: string[];
  onToggle: (slug: string) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const found = q ? brands.filter((b) => `${b.name} ${b.host}`.toLowerCase().includes(q)) : brands;
  // Chosen brands lead, so they can always be seen and unticked.
  const list = [...found.filter((b) => chosen.includes(b.slug)), ...found.filter((b) => !chosen.includes(b.slug))].slice(0, SHOWN);
  const full = chosen.length >= MAX_BRANDS;

  return (
    <fieldset>
      <legend className={`${labelClass} flex w-full justify-between gap-2`}>
        Brand tujuan
        <span className="font-normal tabular-nums text-slate-500">
          {chosen.length}/{MAX_BRANDS}
        </span>
      </legend>
      {chosen.map((slug) => (
        <input key={slug} type="hidden" name="brand" value={slug} />
      ))}
      {brands.length > 6 && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          placeholder="Cari nama atau domain"
          aria-label="Cari brand"
          className={fieldClass}
        />
      )}
      {list.length === 0 ? (
        <p role="status" className="mt-2 text-sm text-slate-600">Tidak ada brand yang cocok.</p>
      ) : (
        <ul className="relative mt-2 max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
          {list.map((b) => {
            const on = chosen.includes(b.slug);
            return (
              <li key={b.slug}>
                <label className={`flex cursor-pointer items-center gap-3 px-3 py-2 has-focus-visible:bg-indigo-50 has-disabled:cursor-not-allowed has-disabled:opacity-50 ${on ? "bg-indigo-50" : "hover:bg-slate-50"}`}>
                  <input type="checkbox" checked={on} disabled={!on && full} onChange={() => onToggle(b.slug)} className="size-4 shrink-0 accent-indigo-600" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{b.name}</span>
                    <span className="block truncate text-xs text-slate-500">{b.host || "Belum punya domain"}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {found.length > SHOWN && <p className="mt-1.5 text-xs text-slate-500">{found.length - SHOWN} brand lain. Ketik untuk mencari.</p>}
      {error && <p className={errorClass}>{error}</p>}
    </fieldset>
  );
}
