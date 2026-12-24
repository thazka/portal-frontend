"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { saveArticleAction, type FormState } from "@/app/manage/[site]/actions";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { ReviewPanel } from "@/components/admin/ReviewPanel";
import { RichEditor } from "@/components/admin/RichEditor";
import { buttonClass, errorClass, fieldClass, hintClass, labelClass } from "@/components/ui/styles";
import { Notice, Panel } from "@/components/ui/ui";
import { PRIORITY_LABEL, type AdminArticle } from "@/types/admin.types";
import type { Category } from "@/types/api.types";
import { PositionField } from "@/components/base/PositionField";
import { positionOf, type Position } from "@/lib/position";
import { TagInput } from "@/components/console/TagInput";
import { ReadabilityNote } from "@/components/ui/ReadabilityNote";

const initial: FormState = {};

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className={errorClass}>
      {message}
    </p>
  ) : null;
}

/** ISO instant -> value for <input type="datetime-local"> in the browser's own time zone. */
function toLocalInput(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ArticleForm({
  article,
  categories,
  canPublish,
  defaultAuthor,
}: {
  article?: AdminArticle;
  categories: Category[];
  canPublish: boolean;
  defaultAuthor: string;
}) {
  const [state, action, pending] = useActionState(saveArticleAction, initial);
  const v = state.values;
  const err = state.fields ?? {};

  const [cover, setCover] = useState(v?.coverImageUrl ?? article?.coverImageUrl ?? "");
  const [text, setText] = useState(article?.body);
  const [pickCover, setPickCover] = useState(false);
  const [status, setStatus] = useState(v?.status ?? article?.status ?? "DRAFT");
  const [keywords, setKeywords] = useState(v?.keywords !== undefined ? v.keywords.split("\n").filter(Boolean) : (article?.keywords ?? []));
  // A verdict applies to the saved article, so it is held back while there are unsaved edits.
  const [edited, setEdited] = useState(false);
  // The browser's time zone is only known on the client, so the field is filled after mount.
  const [localTime, setLocalTime] = useState("");
  useEffect(() => setLocalTime(toLocalInput(v?.publishedAt || article?.publishedAt)), [v?.publishedAt, article?.publishedAt]);
  const publishedAtIso = localTime ? new Date(localTime).toISOString() : "";
  const isFuture = localTime !== "" && new Date(localTime).getTime() > Date.now();

  const submitLabel = pending ? "Menyimpan…" : isFuture && status === "PUBLISHED" ? "Simpan & jadwalkan" : "Simpan";

  return (
    <>
      {article && <ReviewPanel article={article} canPublish={canPublish} dirty={edited} />}
      <form action={action} noValidate onChange={() => setEdited(true)}>
        {article && <input type="hidden" name="id" value={article.id} />}
        <input type="hidden" name="publishedAt" value={publishedAtIso} />

        {state.error && <Notice tone="danger" className="mb-5">{state.error}</Notice>}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <label htmlFor="title" className={labelClass}>Judul</label>
              <input id="title" name="title" defaultValue={v?.title ?? article?.title} required maxLength={200}
                aria-invalid={!!err.title} aria-describedby="title-err" className={`${fieldClass} text-base`} />
              <FieldError id="title-err" message={err.title} />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className={labelClass} id="body-label">Isi artikel</span>
              <div className="mt-1.5">
                <RichEditor initial={article?.body} invalid={!!err.body} describedBy="body-err" onChange={(body) => { setText(body); setEdited(true); }} />
                <ReadabilityNote body={text} />
              </div>
              <FieldError id="body-err" message={err.body} />
            </div>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-6">
            <Panel title="Penerbitan">
              <div>
                <label htmlFor="status" className={labelClass}>Status</label>
                <select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}
                  aria-invalid={!!err.status} aria-describedby="status-err" className={fieldClass}>
                  <option value="DRAFT">Draf</option>
                  <option value="REVIEW">Menunggu tinjauan</option>
                  {article?.status === "APPROVED" && <option value="APPROVED">Siap terbit</option>}
                  {canPublish && <option value="PUBLISHED">Terbit</option>}
                </select>
                <FieldError id="status-err" message={err.status} />
              </div>

              {canPublish && (
                <div>
                  <label htmlFor="priority" className={labelClass}>Prioritas</label>
                  <select key={v?.priority ?? "init"} id="priority" name="priority" defaultValue={v?.priority ?? article?.priority ?? "NORMAL"} className={fieldClass}>
                    {Object.entries(PRIORITY_LABEL).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <p className={hintClass}>Artikel tinggi atau mendesak yang belum terbit tampil paling atas di daftar.</p>
                </div>
              )}

              {canPublish && (
                <div>
                  <label htmlFor="publishedLocal" className={labelClass}>Waktu terbit</label>
                  <input id="publishedLocal" type="datetime-local" value={localTime} onChange={(e) => setLocalTime(e.target.value)}
                    aria-invalid={!!err.publishedAt} aria-describedby="published-hint published-err" className={fieldClass} />
                  {localTime && (
                    <button type="button" onClick={() => { setLocalTime(""); setEdited(true); }} className={`${buttonClass("ghost", "sm")} mt-2`}>
                      Terbitkan sekarang
                    </button>
                  )}
                  <p id="published-hint" className={hintClass}>
                    {status === "PUBLISHED" && isFuture
                      ? "Artikel dijadwalkan: baru tampil di situs pada waktu ini (paling lambat sekitar satu menit sesudahnya)."
                      : "Kosongkan untuk terbit saat disimpan. Pilih waktu di masa depan lalu status “Terbit” untuk menjadwalkan."}
                  </p>
                  <FieldError id="published-err" message={err.publishedAt} />
                </div>
              )}

              <PositionField name="position" defaultValue={v ? (v.position as Position) : positionOf(article ?? {})} />

              <div className="flex items-center gap-2 pt-1">
                <button type="submit" disabled={pending} className={`${buttonClass("primary")} flex-1`}>
                  {submitLabel}
                </button>
                <Link href="/admin" className={buttonClass("ghost")}>Batal</Link>
              </div>
            </Panel>

            <Panel title="Detail">
              <div>
                <label htmlFor="categorySlug" className={labelClass}>Kategori</label>
                <select key={v?.categorySlug ?? "init"} id="categorySlug" name="categorySlug" defaultValue={v?.categorySlug ?? article?.categorySlug ?? ""} required
                  aria-invalid={!!err.categorySlug} aria-describedby="cat-err" className={fieldClass}>
                  <option value="" disabled>Pilih kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <FieldError id="cat-err" message={err.categorySlug} />
              </div>

              <div>
                <label htmlFor="authorName" className={labelClass}>Nama penulis</label>
                <input id="authorName" name="authorName" defaultValue={v?.authorName ?? article?.authorName ?? defaultAuthor} maxLength={100}
                  aria-invalid={!!err.authorName} aria-describedby="author-err" className={fieldClass} />
                <FieldError id="author-err" message={err.authorName} />
              </div>

              <div>
                <label htmlFor="excerpt" className={labelClass}>Ringkasan</label>
                <textarea id="excerpt" name="excerpt" rows={4} maxLength={400} defaultValue={v?.excerpt ?? article?.excerpt}
                  aria-invalid={!!err.excerpt} aria-describedby="excerpt-err excerpt-hint" className={fieldClass} />
                <p id="excerpt-hint" className={hintClass}>Kosongkan untuk diambil otomatis dari awal isi artikel.</p>
                <FieldError id="excerpt-err" message={err.excerpt} />
              </div>

              <TagInput
                label="Kata kunci"
                name="keywords"
                value={keywords}
                onChange={(tags) => { setKeywords(tags); setEdited(true); }}
                maxLength={60}
                hint="Maksimal 10. Kata yang dicari orang: nama, tempat, topik."
                error={err.keywords}
              />

              <div>
                <label htmlFor="slug" className={labelClass}>Slug (alamat artikel)</label>
                <input id="slug" name="slug" defaultValue={v?.slug ?? article?.slug} maxLength={120} placeholder="dibuat dari judul"
                  aria-invalid={!!err.slug} aria-describedby="slug-err slug-hint" className={fieldClass} />
                <p id="slug-hint" className={hintClass}>
                  Mengubah slug artikel yang sudah terbit mengubah alamatnya; tautan lama berhenti bekerja.
                </p>
                <FieldError id="slug-err" message={err.slug} />
              </div>
            </Panel>

            <Panel title="Sumber dan hak pakai" description="Tampil di bawah artikel. Kosongkan bila berita buatan sendiri.">
              {([["sourceName", "Nama sumber", 100], ["sourceUrl", "Tautan sumber", 500], ["coverCredit", "Kredit foto sampul", 100]] as const).map(([name, label, max]) => (
                <div key={name}>
                  <label htmlFor={name} className={labelClass}>{label}</label>
                  <input id={name} name={name} type={name === "sourceUrl" ? "url" : "text"} maxLength={max} defaultValue={v?.[name] ?? article?.[name]}
                    aria-invalid={!!err[name]} aria-describedby={`${name}-err`} className={fieldClass} />
                  <FieldError id={`${name}-err`} message={err[name]} />
                </div>
              ))}
            </Panel>

            <Panel title="Gambar sampul">
              {cover && (
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                  <img src={cover} alt="Pratinjau sampul" className="aspect-video w-full rounded-lg border border-slate-200 object-cover" />
                </div>
              )}
              <div>
                <label htmlFor="coverImageUrl" className="sr-only">Alamat gambar sampul</label>
                <input id="coverImageUrl" name="coverImageUrl" value={cover} onChange={(e) => setCover(e.target.value)} maxLength={500}
                  placeholder="Unggah, atau tempel URL https://…" aria-invalid={!!err.coverImageUrl} aria-describedby="cover-err" className={`${fieldClass} mt-0!`} />
                <FieldError id="cover-err" message={err.coverImageUrl} />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setPickCover(true)} className={buttonClass("secondary", "sm")}>
                  {cover ? "Ganti gambar" : "Pilih gambar"}
                </button>
                {cover && (
                  <button type="button" onClick={() => { setCover(""); setEdited(true); }} className={buttonClass("danger", "sm")}>Hapus sampul</button>
                )}
              </div>
            </Panel>
          </aside>
        </div>

        <MediaPicker open={pickCover} onClose={() => setPickCover(false)} title="Gambar sampul"
          onPick={(img) => { setCover(img.url); setPickCover(false); setEdited(true); }} />
      </form>
    </>
  );
}
