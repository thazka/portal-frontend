"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Icon } from "@/components/ui/icons";
import { Select, type Option } from "@/components/ui/Select";
import { buttonClass, cardClass, fieldClass, linkClass } from "@/components/ui/styles";
import { Badge, EmptyState, Pager } from "@/components/ui/ui";
import { EMPTY_FILTER, OPTIONS, PAGE_SIZE, TOTAL_LIMIT, filterHref, type FilterKey, type Material, type MaterialFilter, type MaterialResult } from "@/lib/console/materials";

// A fixed zone, so the server and the browser print the same text.
const day = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" });
const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const count = new Intl.NumberFormat("id-ID");

const isoDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });
/** The date `ago` days back, as a date field wants it. */
const isoDay = (ago: number) => isoDate.format(Date.now() - ago * 86_400_000);

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
const SENTIMENT: Record<string, string> = { pos: "Positif", neg: "Negatif", net: "Netral" };

export function MaterialList({ filter, result, failed }: { filter: MaterialFilter; result: MaterialResult; failed: boolean }) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const [query, setQuery] = useState(filter.q);

  /** Any change but the page itself starts again at page one. */
  function apply(change: Partial<MaterialFilter>) {
    startTransition(() => router.replace(filterHref({ ...filter, page: 1, ...change }), { scroll: false }));
  }

  // Search while typing, after a pause long enough not to ask for every letter.
  const latest = useRef(apply);
  latest.current = apply;
  const sent = useRef(filter.q);
  useEffect(() => {
    const value = query.trim();
    // One letter matches nearly everything and only costs a query.
    if (value === sent.current || value.length === 1) return;
    const timer = setTimeout(() => {
      sent.current = value;
      latest.current({ q: value });
    }, 600);
    return () => clearTimeout(timer);
  }, [query]);

  function reset(change: Partial<MaterialFilter>) {
    if (change.q === "") {
      sent.current = "";
      setQuery("");
    }
    apply(change);
  }

  const [open, setOpen] = useState(false);
  const active = Object.entries(filter).filter(([key, value]) => !["page", "sort", "q", "hours", "from", "to"].includes(key) && value !== "").length;
  const anyOn = active > 0 || filter.q !== "" || filter.hours !== "";

  const dropdown = (key: FilterKey, label: string, options: readonly Option[]) => (
    <Select label={label} value={filter[key]} options={options} highlight={filter[key] !== ""} onChange={(value) => apply({ [key]: value })} />
  );
  /** Choosing "Pilih tanggal" starts with the last seven days, so the list stays meaningful. */
  function pickTime(hours: string) {
    const custom = hours === "rentang";
    apply({ hours, from: custom ? isoDay(6) : "", to: custom ? isoDay(0) : "" });
  }
  const dateField = (key: "from" | "to", label: string) => (
    <label className="block text-xs font-medium text-slate-500">
      {label}
      {/* Uncontrolled, so a date half typed is left alone; the key resets it when the address changes. */}
      <input key={filter[key]} type="date" defaultValue={filter[key]} min="2020-01-01" max={isoDay(0)}
        onChange={(e) => e.target.value >= "2020-01-01" && e.target.value <= isoDay(0) && apply({ [key]: e.target.value })}
        className={`${fieldClass} mt-1! h-10`} />
    </label>
  );

  /** Choices that came from the data; the one in use stays listed even when nothing matches it. */
  const found = (key: "category" | "source" | "country", all: string, values: (readonly [string, string])[]) => {
    const current = filter[key];
    const missing = current && !values.some(([v]) => v === current) ? [[current, current] as const] : [];
    return [["", all] as const, ...missing, ...values];
  };

  const groups: { label: string; items: Material[] }[] = [];
  for (const m of result.items) {
    const label = day.format(new Date(m.publishedAt));
    if (groups.at(-1)?.label === label) groups.at(-1)!.items.push(m);
    else groups.push({ label, items: [m] });
  }

  const from = (result.page - 1) * PAGE_SIZE + 1;
  const total = result.total >= TOTAL_LIMIT ? `${count.format(TOTAL_LIMIT)}+` : count.format(result.total);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside aria-label="Filter" className={`${cardClass} lg:sticky lg:top-20`}>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold lg:hidden ${ring}`}>
          Filter{active > 0 ? ` (${active})` : ""}
          <span aria-hidden="true" className="text-slate-500">{open ? "Tutup" : "Buka"}</span>
        </button>
        <div className={`space-y-3 p-4 max-lg:border-t max-lg:border-slate-100 ${open ? "" : "max-lg:hidden"}`}>
          <Select label="Waktu terbit" value={filter.hours} options={OPTIONS.hours} highlight={filter.hours !== ""} onChange={pickTime} />
          {filter.hours === "rentang" && (
            <div className="grid gap-2">
              {dateField("from", "Dari")}
              {dateField("to", "Sampai")}
              <p className="text-xs leading-5 text-slate-500">Paling panjang 31 hari.</p>
            </div>
          )}
          {dropdown("category", "Kelompok media", found("category", "Semua kelompok", result.categories.map((c) => [c.name, `${c.name} (${count.format(c.count)})`] as const)))}
          {dropdown("source", "Nama situs", found("source", "Semua situs", result.sources.map((v) => [v, v] as const)))}
          {dropdown("tier", "Tier media", OPTIONS.tier)}
          {dropdown("language", "Bahasa", OPTIONS.language)}
          {dropdown("country", "Negara sumber", found("country", "Semua negara", result.countries.map((v) => [v, v] as const)))}
          {dropdown("sentiment", "Sentimen", OPTIONS.sentiment)}
          {dropdown("safety", "Sensitivitas", OPTIONS.safety)}
          {anyOn && (
            <button type="button" onClick={() => reset({ ...EMPTY_FILTER, sort: filter.sort })} className={`${buttonClass("secondary", "sm")} w-full`}>Reset filter</button>
          )}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 basis-64">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input type="search" aria-label="Cari judul atau isi" placeholder="Cari judul atau isi berita" maxLength={100} value={query} onChange={(e) => setQuery(e.target.value)} className={`${fieldClass} mt-0! py-2.5 pl-9!`} />
          </div>
          <Select label="Urutan" hideLabel className="w-44" value={filter.sort} options={OPTIONS.sort} onChange={(sort) => apply({ sort })} />
        </div>
        <p role="status" className="my-3 text-sm tabular-nums text-slate-600">
          {loading ? "Memuat…" : result.items.length === 0 ? "0 berita" : `${from}–${from + result.items.length - 1} dari ${total} berita`}
        </p>

        <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
          {failed ? null : groups.length === 0 ? (
            <EmptyState title="Tidak ada berita yang cocok">Longgarkan filternya atau ubah kata pencarian.</EmptyState>
          ) : (
            <div className="space-y-4">
              {groups.map((g) => (
                <section key={g.label} className={`${cardClass} overflow-hidden`}>
                  <h2 className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">{g.label}</h2>
                  <ul className="divide-y divide-slate-100">
                    {g.items.map((m) => (
                      <li key={m.id} className="flex gap-3 p-4 transition-colors hover:bg-slate-50/70">
                        <Thumbnail key={m.id} src={m.image} />
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                          <div className="min-w-0 flex-1 basis-72">
                            <h3 className="font-semibold leading-6 text-slate-900">{m.title}</h3>
                            <p className="mt-1 line-clamp-2 max-w-[70ch] text-sm leading-6 text-slate-600">{m.excerpt}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
                              {m.category && <Badge tone="info">{m.category}</Badge>}
                              {m.sensitive && <Badge tone="warning">Sensitif, cek dulu</Badge>}
                              <span>{m.source}</span>
                              <time dateTime={m.publishedAt} className="tabular-nums">{clock.format(new Date(m.publishedAt))}</time>
                              {SENTIMENT[m.sentiment] && <span>{SENTIMENT[m.sentiment]}</span>}
                              {/^https?:\/\//.test(m.url) && (
                                <a href={m.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                                  Baca asli<span className="sr-only"> (tab baru)</span>
                                </a>
                              )}
                            </div>
                          </div>
                          <Link href={`/distribute?bahan=${encodeURIComponent(m.id)}`} prefetch={false} className={buttonClass("secondary", "sm")}>
                            <Icon name="sparkles" />
                            Tulis untuk brand
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
          <Pager page={result.page} pages={result.pages} hrefFor={(page) => filterHref({ ...filter, page })} />
        </div>
      </div>
    </div>
  );
}

/** The story's picture. Without one, or when it cannot be loaded, the row has no picture column at all. */
function Thumbnail({ src }: { src?: string }) {
  const [broken, setBroken] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  // A picture that failed before the page became interactive fires no error event.
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth === 0) setBroken(true);
  }, []);
  if (!src || broken) return null;
  return (
    <div className="relative min-h-24 w-20 shrink-0 self-stretch overflow-hidden rounded-lg bg-slate-100 sm:w-44">
      {/* eslint-disable-next-line @next/next/no-img-element -- remote pictures of many publishers */}
      <img ref={image} src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
