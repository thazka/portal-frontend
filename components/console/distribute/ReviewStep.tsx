import { useState } from "react";
import { ArticleBody } from "@/components/base/ArticleBody";
import { buttonClass, cardClass, fieldClass, labelClass } from "@/components/ui/styles";
import { Badge, Notice } from "@/components/ui/ui";
import type { ArticleBodyData } from "@/types/api.types";
import { missing, type Category, type DistributeBrand, type Draft, type Saved } from "./model";
import { PositionField } from "@/components/base/PositionField";
import { SchedulePanel, type Schedule } from "./SchedulePanel";
import { TagInput } from "@/components/console/TagInput";
import { ReadabilityNote } from "@/components/ui/ReadabilityNote";

export interface Failure {
  brand: string;
  message: string;
}

/** Step 2: the list of versions on the left, one version at a time on the right. */
export function ReviewStep({
  brands,
  order,
  drafts,
  failures,
  writing,
  onCancel,
  saved,
  selected,
  onSelect,
  onPatch,
  onCategoryForAll,
  onRewrite,
  rewriting,
  rewriteError,
  original,
  publishing,
  publishError,
  onPublish,
  schedule,
  onSchedule,
}: {
  brands: Map<string, DistributeBrand>;
  /** Brands that were asked for, in the order they were chosen. */
  order: string[];
  drafts: Record<string, Draft>;
  failures: Failure[];
  /** Brands whose version has not arrived yet. */
  writing: string[];
  onCancel: () => void;
  saved: Record<string, Saved>;
  selected: string;
  onSelect: (brand: string) => void;
  onPatch: (brand: string, change: Partial<Draft>) => void;
  onCategoryForAll: (slug: string) => void;
  onRewrite: (brand: string) => void;
  rewriting: string | null;
  rewriteError: Record<string, string>;
  original: { title: string; body: ArticleBodyData } | null;
  publishing: boolean;
  publishError?: string;
  onPublish: (status: "DRAFT" | "PUBLISHED", times?: Record<string, string>) => void;
  schedule: Schedule;
  onSchedule: (next: Schedule) => void;
}) {
  // Open again after a failed attempt, so the chosen time is still in view.
  const [scheduling, setScheduling] = useState(schedule.start !== "");
  const nameOf = (slug: string) => brands.get(slug)?.name ?? slug;
  const open = order.filter((slug) => drafts[slug] && !saved[slug]);
  const blocked = open.filter((slug) => missing(drafts[slug]));
  const common: Category[] =
    open.length < 2 ? [] : drafts[open[0]].categories.filter((c) => open.every((slug) => drafts[slug].categories.some((x) => x.slug === c.slug)));
  const draft = drafts[selected];
  const locked = Boolean(saved[selected]);
  const busy = writing.length > 0;
  const disabled = busy || publishing || rewriting !== null || open.length === 0 || blocked.length > 0;
  const isWriting = writing.includes(selected);

  function statusOf(slug: string) {
    if (writing.includes(slug)) return { tone: "neutral" as const, text: "Menulis…" };
    if (saved[slug]) return { tone: "success" as const, text: "Tersimpan" };
    const d = drafts[slug];
    if (!d) return { tone: "danger" as const, text: "Gagal ditulis" };
    const gap = missing(d);
    if (gap) return { tone: "warning" as const, text: gap };
    if (d.warnings.length) return { tone: "warning" as const, text: `${d.warnings.length} peringatan` };
    return { tone: "info" as const, text: "Siap" };
  }

  return (
    <div>
      <div className="grid items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className={`${cardClass} overflow-hidden lg:sticky lg:top-20`}>
          <ul aria-label="Versi per portal" className="relative max-h-80 divide-y divide-slate-100 overflow-y-auto lg:max-h-[55dvh]">
            {order.map((slug) => {
              const status = statusOf(slug);
              return (
                <li key={slug}>
                  <button
                    type="button"
                    onClick={() => onSelect(slug)}
                    aria-current={slug === selected}
                    className={`flex w-full flex-col items-start gap-1 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 ${slug === selected ? "bg-indigo-50" : "hover:bg-slate-50"}`}
                  >
                    <span className="w-full truncate text-sm font-medium">{nameOf(slug)}</span>
                    <Badge tone={status.tone}>
                      {writing.includes(slug) && <Spinner className="size-3" />}
                      {status.text}
                    </Badge>
                  </button>
                </li>
              );
            })}
          </ul>
          {common.length > 0 && (
            <div className="border-t border-slate-100 p-4">
              <label htmlFor="all-cat" className={labelClass}>Samakan kategori</label>
              <select id="all-cat" value="" onChange={(e) => e.target.value && onCategoryForAll(e.target.value)} className={fieldClass}>
                <option value="">Pilih…</option>
                {common.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
        </aside>

        <section aria-label={`Versi ${nameOf(selected)}`} className={`${cardClass} min-w-0 p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">{nameOf(selected)}</h3>
            {!locked && !isWriting && (
              <button type="button" onClick={() => onRewrite(selected)} disabled={rewriting !== null || publishing} className={buttonClass("secondary", "sm")}>
                {rewriting === selected ? "Menulis ulang…" : draft ? "Tulis ulang versi ini" : "Coba lagi"}
              </button>
            )}
          </div>
          {rewriteError[selected] && <Notice tone="danger" className="mt-3">{rewriteError[selected]}</Notice>}

          {isWriting ? (
            <div role="status" className="mt-4">
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <Spinner className="size-4 text-indigo-600" />
                AI sedang menulis versi {nameOf(selected)}…
              </p>
              <div aria-hidden="true" className="mt-4 animate-pulse space-y-3 motion-reduce:animate-none">
                <div className="h-10 rounded-lg bg-slate-100" />
                <div className="h-16 rounded-lg bg-slate-100" />
                <div className="h-4 w-11/12 rounded bg-slate-100" />
                <div className="h-4 rounded bg-slate-100" />
                <div className="h-4 w-4/5 rounded bg-slate-100" />
              </div>
            </div>
          ) : !draft ? (
            <Notice tone="danger" className="mt-3">
              {failures.find((f) => f.brand === selected)?.message ?? "Versi ini belum berhasil ditulis."}
            </Notice>
          ) : (
            <fieldset disabled={locked} className="mt-3 space-y-4">
              {locked && <Notice tone="success">Versi ini sudah tersimpan. Ubah lewat admin portal.</Notice>}
              {draft.warnings.length > 0 && (
                <ul className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                  {draft.warnings.map((w, i) => (
                    <li key={i}>⚠ {w}</li>
                  ))}
                </ul>
              )}
              <div>
                <label htmlFor="v-title" className={labelClass}>Judul</label>
                <input id="v-title" value={draft.title} maxLength={200} onChange={(e) => onPatch(selected, { title: e.target.value })} className={fieldClass} />
              </div>
              <div>
                <label htmlFor="v-excerpt" className={labelClass}>Ringkasan</label>
                <textarea id="v-excerpt" value={draft.excerpt} maxLength={400} rows={2} onChange={(e) => onPatch(selected, { excerpt: e.target.value })} className={fieldClass} />
              </div>
              <TagInput
                key={selected}
                label="Kata kunci"
                name="v-keywords"
                value={draft.keywords}
                onChange={(keywords) => onPatch(selected, { keywords })}
                maxLength={60}
                hint="Disarankan AI. Maksimal 10."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="v-category" className={labelClass}>Kategori</label>
                  <select id="v-category" value={draft.categorySlug} onChange={(e) => onPatch(selected, { categorySlug: e.target.value })} className={fieldClass}>
                    <option value="">Pilih kategori…</option>
                    {draft.categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="v-author" className={labelClass}>Nama penulis yang tampil</label>
                  <input id="v-author" value={draft.authorName} maxLength={100} onChange={(e) => onPatch(selected, { authorName: e.target.value })} className={fieldClass} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {([["sourceName", "Nama sumber", 100], ["sourceUrl", "Tautan sumber", 500], ["coverCredit", "Kredit foto", 100]] as const).map(([field, label, max]) => (
                  <div key={field}>
                    <label htmlFor={`v-${field}`} className={labelClass}>{label}</label>
                    <input id={`v-${field}`} value={draft[field]} maxLength={max} onChange={(e) => onPatch(selected, { [field]: e.target.value })} className={fieldClass} />
                  </div>
                ))}
              </div>
              <PositionField name={`position-${selected}`} value={draft.position} onChange={(position) => onPatch(selected, { position })} note={draft.featuredReason ? `Saran AI untuk kotak Pilihan: ${draft.featuredReason}` : undefined} />
              <div>
                <p className={labelClass}>Isi</p>
                <div className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <ArticleBody body={draft.body} />
                </div>
                <div className="mt-2">
                  <ReadabilityNote body={draft.body} />
                </div>
                <p className="mt-2 text-xs text-slate-500">Untuk menyunting isi, simpan sebagai draf lalu buka artikelnya di admin portal.</p>
              </div>
            </fieldset>
          )}

          {original && (
            <details className="mt-4 border-t border-slate-100 pt-4">
              <summary className="cursor-pointer text-sm font-medium text-indigo-700">Lihat naskah asli</summary>
              <div className="mt-3 rounded-lg border border-slate-200 p-4">
                <p className="mb-3 font-semibold">{original.title}</p>
                <ArticleBody body={original.body} />
              </div>
            </details>
          )}
        </section>
      </div>

      <div className="sticky bottom-3 z-10 mt-4 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
        {publishError && <Notice tone="danger" className="mb-3">{publishError}</Notice>}
        {scheduling && (
          <SchedulePanel value={schedule} onChange={onSchedule} order={order} open={open} nameOf={nameOf}
            disabled={disabled} onConfirm={(times) => onPublish("PUBLISHED", times)} />
        )}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <p role="status" className="mr-auto text-sm text-slate-600">
            {busy
              ? `${order.length - writing.length} dari ${order.length} versi selesai. Yang sudah jadi bisa diperiksa sekarang.`
              : blocked.length
                ? `Lengkapi dulu: ${blocked.map(nameOf).join(", ")}`
                : `${open.length} versi siap disimpan`}
          </p>
          {busy && (
            <button type="button" onClick={onCancel} className={buttonClass("ghost")}>Batalkan</button>
          )}
          <button type="button" onClick={() => onPublish("DRAFT")} disabled={disabled} className={buttonClass("secondary")}>
            {publishing ? "Menyimpan…" : "Simpan sebagai draf"}
          </button>
          <button type="button" onClick={() => setScheduling((s) => !s)} disabled={disabled} aria-expanded={scheduling}
            aria-controls="schedule-panel" className={buttonClass("secondary")}>
            {scheduling ? "Tutup jadwal" : "Jadwalkan"}
          </button>
          <button
            type="button"
            disabled={disabled}
            className={buttonClass("primary")}
            onClick={() => confirm(`Terbitkan ${open.length} artikel sekarang di situsnya masing-masing?`) && onPublish("PUBLISHED")}
          >
            {open.length > 0 ? `Terbitkan ${open.length} artikel` : "Terbitkan artikel"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Spinner({ className }: { className: string }) {
  return <span aria-hidden="true" className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none ${className}`} />;
}
