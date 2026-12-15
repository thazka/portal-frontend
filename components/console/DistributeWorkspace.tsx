"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import {
  publishAction,
  regenerateAction,
  rewriteAction,
  type PublishState,
  type RewriteState,
} from "@/app/console/actions";
import { MediaEndpointProvider } from "@/components/admin/MediaEndpoint";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { RichEditor } from "@/components/admin/RichEditor";
import { ArticleBody } from "@/components/base/ArticleBody";
import { buttonClass, errorClass, fieldClass, hintClass, labelClass, linkClass } from "@/components/ui/styles";
import { Notice } from "@/components/ui/ui";
import type { ConsoleBrand, Variant } from "@/lib/console/api";
import type { ArticleBodyData } from "@/types/api.types";

const MAX_BRANDS = 6;
const input = fieldClass;
const primary = buttonClass("primary");
const secondary = buttonClass("secondary", "sm");
const card = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

const rewriteInitial: RewriteState = {};
const publishInitial: PublishState = {};

/** What the editor may still change on each brand's version before saving. */
interface Draft {
  title: string;
  excerpt: string;
  categorySlug: string;
  authorName: string;
  body: ArticleBodyData;
  warnings: string[];
  /** Show in the picks sections of the home page; starts as the AI's suggestion (or the editor's blanket choice). */
  featured: boolean;
  featuredReason: string;
}

type FeaturedMode = "ai" | "all" | "none";

function FieldError({ message }: { message?: string }) {
  return message ? <p className={errorClass}>{message}</p> : null;
}

export function DistributeWorkspace({ brands }: { brands: ConsoleBrand[] }) {
  const [state, action, pending] = useActionState(rewriteAction, rewriteInitial);
  const [published, publishForm, publishing] = useActionState(publishAction, publishInitial);

  // The form is reset by React after every action, so the fields are controlled.
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [cite, setCite] = useState(false);
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  // One cover for every site. The AI never sees it; the save step copies it into each brand's library.
  // Empty means "the first image of the story".
  const [cover, setCover] = useState("");
  const [pickCover, setPickCover] = useState(false);
  // Who decides whether the story goes into the "picks" sections of each brand's home page.
  const [featuredMode, setFeaturedMode] = useState<FeaturedMode>("ai");

  const bySlug = useMemo(() => new Map(brands.map((b) => [b.slug, b])), [brands]);
  const shown = brands.filter((b) => b.name.toLowerCase().includes(filter.trim().toLowerCase()));
  // Images are uploaded into the first chosen brand's library; the save step copies them into the others.
  const library = chosen[0] ?? brands[0]?.slug ?? "";

  // The result of a rewrite becomes editable drafts. Derived during render, so a new result replaces the old ones.
  const [seen, setSeen] = useState<RewriteState["result"]>(undefined);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [regenError, setRegenError] = useState<Record<string, string>>({});
  const [, startTransition] = useTransition();
  const [regenerating, setRegenerating] = useState<string | null>(null);
  // React resets the form after every action, which unticks controlled checkboxes in the DOM: remount them.
  const [stateSeen, setStateSeen] = useState(state);
  const [epoch, setEpoch] = useState(0);
  if (state !== stateSeen) {
    setStateSeen(state);
    setEpoch((e) => e + 1);
  }
  if (state.result !== seen) {
    setSeen(state.result);
    const next: Record<string, Draft> = {};
    for (const v of state.result?.variants ?? []) next[v.brand] = toDraft(v, bySlug.get(v.brand)?.name ?? v.brand, state.categories?.[v.brand]?.[0]?.slug ?? "", featuredMode);
    setDrafts(next);
    setRegenError({});
  }

  function toggle(slug: string) {
    setChosen((cur) => (cur.includes(slug) ? cur.filter((s) => s !== slug) : cur.length < MAX_BRANDS ? [...cur, slug] : cur));
  }

  function patch(brand: string, change: Partial<Draft>) {
    setDrafts((cur) => ({ ...cur, [brand]: { ...cur[brand], ...change } }));
  }

  function again(brand: string) {
    if (!state.source) return;
    const source = state.source;
    setRegenerating(brand);
    setRegenError((cur) => ({ ...cur, [brand]: "" }));
    startTransition(async () => {
      const res = await regenerateAction(source, brand);
      if (res.variant) {
        const keep = drafts[brand];
        setDrafts((cur) => ({ ...cur, [brand]: { ...toDraft(res.variant!, bySlug.get(brand)?.name ?? brand, keep?.categorySlug ?? "", featuredMode), categorySlug: keep?.categorySlug ?? "", featured: keep?.featured ?? false } }));
      } else {
        setRegenError((cur) => ({ ...cur, [brand]: res.error ?? "Gagal menulis ulang." }));
      }
      setRegenerating(null);
    });
  }

  const variants = state.result?.variants ?? [];
  const items = JSON.stringify(
    variants.map((v) => {
      const d = drafts[v.brand];
      return d && { brand: v.brand, title: d.title, excerpt: d.excerpt, body: d.body, categorySlug: d.categorySlug, authorName: d.authorName, coverImageUrl: cover, featured: d.featured };
    }),
  );
  // Categories every chosen brand has, so one choice can be applied to all cards.
  const commonCategories = variants.length === 0
    ? []
    : (state.categories?.[variants[0].brand] ?? []).filter((c) => variants.every((v) => state.categories?.[v.brand]?.some((x) => x.slug === c.slug)));
  const incomplete = variants.some((v) => !drafts[v.brand]?.title.trim() || !drafts[v.brand]?.categorySlug);
  const origin = typeof window === "undefined" ? "" : window.location;

  return (
    <div className="space-y-8">
      <MediaEndpointProvider value={`/files/${library}`}>
        <form action={action} className={`${card} space-y-6`} noValidate>
          {state.error && <Notice tone="danger">{state.error}</Notice>}

          <fieldset>
            <legend className={labelClass}>
              Brand tujuan <span className="font-normal text-slate-500">(pilih 1–{MAX_BRANDS}, dipilih {chosen.length})</span>
            </legend>
            {brands.length > 8 && (
              <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Cari brand…" aria-label="Cari brand" className={`${input} max-w-xs`} />
            )}
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((b) => {
                const on = chosen.includes(b.slug);
                return (
                  <label key={`${b.slug}:${epoch}`} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-3 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 ${on ? "border-indigo-500 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-500" : "border-slate-300 bg-white hover:bg-slate-50"}`}>
                    <input type="checkbox" className="size-4 accent-indigo-600" name="brand" value={b.slug} checked={on} disabled={!on && chosen.length >= MAX_BRANDS} onChange={() => toggle(b.slug)} />
                    <span>{b.name}</span>
                    <span className="ml-auto text-xs font-normal text-slate-500">{b.themeId}</span>
                  </label>
                );
              })}
            </div>
            <FieldError message={state.fields?.brands} />
          </fieldset>

          <div>
            <label htmlFor="title" className={labelClass}>Judul berita</label>
            <input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} required className={input} aria-invalid={!!state.fields?.title} />
            <FieldError message={state.fields?.title} />
          </div>

          <div>
            <span className={labelClass}>Gambar sampul <span className="font-normal text-slate-500">(opsional, dipakai di semua situs)</span></span>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element -- console preview of a library image
                <img src={cover} alt="Pratinjau sampul" className="h-16 w-28 rounded-lg border border-slate-200 object-cover" />
              ) : (
                <span className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs text-slate-500">Kosong: memakai gambar pertama di isi berita</span>
              )}
              <button type="button" onClick={() => setPickCover(true)} className={secondary}>{cover ? "Ganti sampul" : "Pilih atau unggah sampul"}</button>
              {cover && <button type="button" onClick={() => setCover("")} className={buttonClass("danger", "sm")}>Hapus sampul</button>}
            </div>
            <p className={hintClass}>Tidak dikirim ke AI. Saat disimpan, gambar disalin ke pustaka tiap brand.</p>
            <MediaPicker open={pickCover} onClose={() => setPickCover(false)} title="Gambar sampul"
              onPick={(img) => { setCover(img.url); setPickCover(false); }} />
          </div>

          <div>
            <label htmlFor="featured-mode" className={labelClass}>Berita pilihan di beranda</label>
            <select id="featured-mode" value={featuredMode} onChange={(e) => setFeaturedMode(e.target.value as FeaturedMode)} className={`${input} max-w-sm`}>
              <option value="ai">AI yang menentukan untuk tiap brand</option>
              <option value="all">Jadikan pilihan di semua brand</option>
              <option value="none">Jangan jadikan pilihan</option>
            </select>
            <p className={hintClass}>Menentukan isi awal kotak “Berita pilihan” di tiap kartu hasil. Anda tetap bisa mengubahnya sebelum menyimpan.</p>
          </div>

          <div>
            <span className={labelClass}>Isi berita</span>
            <p className="mb-2 text-xs leading-5 text-slate-500">
              Gambar yang disisipkan diunggah ke pustaka brand pertama yang dipilih, lalu disalin ke brand lain saat disimpan.
            </p>
            <RichEditor initial={state.source?.body as ArticleBodyData | undefined} invalid={!!state.fields?.body} />
            <FieldError message={state.fields?.body} />
          </div>

          <div>
            <label htmlFor="note" className={labelClass}>Catatan untuk AI <span className="font-normal text-slate-500">(opsional)</span></label>
            <input id="note" name="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Contoh: tekankan dampaknya bagi warga" className={input} />
            <FieldError message={state.fields?.note} />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <input type="checkbox" className="size-4 accent-indigo-600" checked={cite} onChange={(e) => setCite(e.target.checked)} /> Cantumkan sumber di akhir tiap artikel
            </label>
            {cite && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="sourceLabel" className={labelClass}>Nama sumber</label>
                  <input id="sourceLabel" name="sourceLabel" value={sourceLabel} onChange={(e) => setSourceLabel(e.target.value)} maxLength={150} placeholder="Siaran pers Dinas Perhubungan" className={input} />
                </div>
                <div>
                  <label htmlFor="sourceUrl" className={labelClass}>Tautan sumber <span className="text-slate-500">(opsional)</span></label>
                  <input id="sourceUrl" name="sourceUrl" type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} maxLength={500} placeholder="https://…" className={input} />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending || chosen.length === 0} className={primary}>
              {pending ? "AI sedang menulis…" : variants.length ? "Buat ulang semua versi" : "Buat versi untuk tiap brand"}
            </button>
            {pending && <span role="status" className="text-sm text-slate-600">Ini bisa memakan waktu hingga satu menit.</span>}
            {chosen.length === 0 && <span className="text-sm text-slate-500">Pilih minimal satu brand.</span>}
          </div>
        </form>
      </MediaEndpointProvider>

      {state.result && (
        <section aria-labelledby="hasil" className="space-y-5">
          <h2 id="hasil" className="text-xl font-semibold tracking-tight text-slate-900">Hasil per brand</h2>

          {state.result.failures.map((f) => (
            <Notice key={f.brand} tone="danger">
              <strong>{bySlug.get(f.brand)?.name ?? f.brand}:</strong> {f.message}
            </Notice>
          ))}

          <form action={publishForm} className="space-y-5">
            <input type="hidden" name="items" value={items} />
            {commonCategories.length > 0 && variants.length > 1 && (
              <div className={card}>
                <label htmlFor="all-cat" className={labelClass}>Kategori untuk semua brand</label>
                <select id="all-cat" value="" className={`${input} max-w-xs`}
                  onChange={(e) => {
                    const slug = e.target.value;
                    if (!slug) return;
                    setDrafts((cur) => Object.fromEntries(Object.entries(cur).map(([k, d]) => [k, { ...d, categorySlug: slug }])));
                  }}>
                  <option value="">Pilih untuk menyamakan…</option>
                  {commonCategories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
                <p className={hintClass}>Hanya kategori yang dimiliki semua brand di bawah. Tiap brand tetap bisa diubah sendiri.</p>
              </div>
            )}
            {variants.map((v) => {
              const d = drafts[v.brand];
              const brand = bySlug.get(v.brand);
              if (!d) return null;
              const categories = state.categories?.[v.brand] ?? [];
              const done = published.results?.find((r) => r.brand === v.brand);
              return (
                <article key={v.brand} className={card}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-slate-900">{brand?.name ?? v.brand} <span className="text-sm font-normal text-slate-500">· {brand?.themeId}</span></h3>
                    <button type="button" onClick={() => again(v.brand)} disabled={regenerating !== null} className={secondary}>
                      {regenerating === v.brand ? "Menulis ulang…" : "Tulis ulang versi ini"}
                    </button>
                  </div>
                  {regenError[v.brand] && <Notice tone="danger" className="mt-3">{regenError[v.brand]}</Notice>}

                  {d.warnings.length > 0 && (
                    <ul className="mt-3 space-y-1 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                      {d.warnings.map((w) => <li key={w}>⚠ {w}</li>)}
                    </ul>
                  )}

                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor={`t-${v.brand}`} className={labelClass}>Judul</label>
                      <input id={`t-${v.brand}`} value={d.title} maxLength={200} onChange={(e) => patch(v.brand, { title: e.target.value })} className={input} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={`e-${v.brand}`} className={labelClass}>Ringkasan</label>
                      <textarea id={`e-${v.brand}`} value={d.excerpt} maxLength={400} rows={2} onChange={(e) => patch(v.brand, { excerpt: e.target.value })} className={input} />
                    </div>
                    <div>
                      <label htmlFor={`c-${v.brand}`} className={labelClass}>Kategori</label>
                      <select id={`c-${v.brand}`} value={d.categorySlug} onChange={(e) => patch(v.brand, { categorySlug: e.target.value })} className={input}>
                        <option value="">Pilih kategori…</option>
                        {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`a-${v.brand}`} className={labelClass}>Nama penulis yang tampil</label>
                      <input id={`a-${v.brand}`} value={d.authorName} maxLength={100} onChange={(e) => patch(v.brand, { authorName: e.target.value })} className={input} />
                    </div>
                  </div>

                  <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm font-medium has-[:checked]:border-indigo-300 has-[:checked]:bg-indigo-50/60">
                    <input type="checkbox" checked={d.featured} onChange={(e) => patch(v.brand, { featured: e.target.checked })} className="mt-0.5 size-4 accent-indigo-600" />
                    <span>
                      Berita pilihan
                      <span className="mt-0.5 block text-xs font-normal text-slate-500">
                        {d.featuredReason ? `Saran AI: ${d.featuredReason}` : "Tampil di bagian “Pilihan” pada beranda brand ini."}
                      </span>
                    </span>
                  </label>

                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-medium text-indigo-700 hover:underline">Lihat isi</summary>
                    <div className="mt-3 max-h-96 overflow-y-auto rounded-lg border border-slate-100 bg-slate-50 p-4">
                      <ArticleBody body={d.body} />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Untuk menyunting isi, simpan sebagai draf lalu buka artikelnya di admin brand.</p>
                  </details>

                  {done && (
                    <Notice tone={done.ok ? "success" : "danger"} className="mt-4">
                      {done.ok ? (
                        <>
                          Tersimpan sebagai {done.status === "PUBLISHED" ? "artikel terbit" : "draf"}.{" "}
                          {brand?.primaryHost && (
                            <a className={linkClass} href={`${origin && origin.protocol}//${brand.primaryHost}${origin && origin.port ? `:${origin.port}` : ""}/admin/articles/${done.id}`}>Buka di admin brand</a>
                          )}
                        </>
                      ) : (
                        <>Gagal: {done.message}</>
                      )}
                    </Notice>
                  )}
                </article>
              );
            })}

            {published.error && <Notice tone="danger">{published.error}</Notice>}

            {variants.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" name="status" value="DRAFT" disabled={publishing || incomplete} className={primary}>
                  {publishing ? "Menyimpan…" : "Simpan semua sebagai draf"}
                </button>
                <button type="submit" name="status" value="PUBLISHED" disabled={publishing || incomplete} className={secondary}
                  onClick={(e) => { if (!confirm("Terbitkan semua versi ini sekarang di masing-masing situs?")) e.preventDefault(); }}>
                  Terbitkan semua sekarang
                </button>
                {incomplete && <span className="text-sm text-slate-500">Lengkapi judul dan kategori tiap brand.</span>}
              </div>
            )}
          </form>
        </section>
      )}
    </div>
  );
}

function toDraft(v: Variant, brandName: string, categorySlug: string, mode: FeaturedMode): Draft {
  return {
    title: v.title,
    excerpt: v.excerpt,
    categorySlug,
    authorName: `Redaksi ${brandName}`,
    body: v.body,
    warnings: v.warnings ?? [],
    featured: mode === "all" ? true : mode === "none" ? false : v.featured === true,
    featuredReason: v.featuredReason ?? "",
  };
}
