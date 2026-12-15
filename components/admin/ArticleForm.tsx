"use client";

import { useActionState, useEffect, useState } from "react";
import { saveArticleAction, type FormState } from "@/app/manage/[site]/actions";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { RichEditor } from "@/components/admin/RichEditor";
import type { AdminArticle } from "@/types/admin.types";
import type { Category } from "@/types/api.types";

const initial: FormState = {};
const input = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-1 text-sm text-red-700">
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
  const [pickCover, setPickCover] = useState(false);
  const [status, setStatus] = useState(v?.status ?? article?.status ?? "DRAFT");
  // The browser's time zone is only known on the client, so the field is filled after mount.
  const [localTime, setLocalTime] = useState("");
  useEffect(() => setLocalTime(toLocalInput(v?.publishedAt || article?.publishedAt)), [v?.publishedAt, article?.publishedAt]);
  const publishedAtIso = localTime ? new Date(localTime).toISOString() : "";
  const isFuture = localTime !== "" && new Date(localTime).getTime() > Date.now();

  return (
    <form action={action} className="space-y-5" noValidate>
      {article && <input type="hidden" name="id" value={article.id} />}
      <input type="hidden" name="publishedAt" value={publishedAtIso} />

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium">Judul</label>
        <input id="title" name="title" defaultValue={v?.title ?? article?.title} required maxLength={200}
          aria-invalid={!!err.title} aria-describedby="title-err" className={input} />
        <FieldError id="title-err" message={err.title} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="categorySlug" className="block text-sm font-medium">Kategori</label>
          <select key={v?.categorySlug ?? "init"} id="categorySlug" name="categorySlug" defaultValue={v?.categorySlug ?? article?.categorySlug ?? ""} required
            aria-invalid={!!err.categorySlug} aria-describedby="cat-err" className={input}>
            <option value="" disabled>Pilih kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <FieldError id="cat-err" message={err.categorySlug} />
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium">Status</label>
          <select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}
            aria-invalid={!!err.status} aria-describedby="status-err" className={input}>
            <option value="DRAFT">Draf</option>
            <option value="REVIEW">Menunggu tinjauan</option>
            {canPublish && <option value="PUBLISHED">Terbit</option>}
          </select>
          <FieldError id="status-err" message={err.status} />
        </div>
      </div>

      {canPublish && (
        <div>
          <label htmlFor="publishedLocal" className="block text-sm font-medium">Waktu terbit</label>
          <div className="flex flex-wrap items-center gap-2">
            <input id="publishedLocal" type="datetime-local" value={localTime} onChange={(e) => setLocalTime(e.target.value)}
              aria-invalid={!!err.publishedAt} aria-describedby="published-hint published-err" className={`${input} !w-auto`} />
            {localTime && (
              <button type="button" onClick={() => setLocalTime("")} className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100">
                Terbitkan sekarang
              </button>
            )}
          </div>
          <p id="published-hint" className="mt-1 text-xs text-slate-500">
            {status === "PUBLISHED" && isFuture
              ? "Artikel dijadwalkan: baru tampil di situs pada waktu ini (paling lambat sekitar satu menit sesudahnya)."
              : "Kosongkan untuk terbit saat disimpan. Pilih waktu di masa depan lalu status “Terbit” untuk menjadwalkan."}
          </p>
          <FieldError id="published-err" message={err.publishedAt} />
        </div>
      )}

      <div>
        <label htmlFor="slug" className="block text-sm font-medium">Slug (alamat artikel)</label>
        <input id="slug" name="slug" defaultValue={v?.slug ?? article?.slug} maxLength={120} placeholder="kosongkan untuk dibuat dari judul"
          aria-invalid={!!err.slug} aria-describedby="slug-err slug-hint" className={input} />
        <p id="slug-hint" className="mt-1 text-xs text-slate-500">
          Mengubah slug artikel yang sudah terbit mengubah alamatnya; tautan lama berhenti bekerja.
        </p>
        <FieldError id="slug-err" message={err.slug} />
      </div>

      <div>
        <label htmlFor="excerpt" className="block text-sm font-medium">Ringkasan</label>
        <textarea id="excerpt" name="excerpt" rows={3} maxLength={400} defaultValue={v?.excerpt ?? article?.excerpt}
          aria-invalid={!!err.excerpt} aria-describedby="excerpt-err excerpt-hint" className={input} />
        <p id="excerpt-hint" className="mt-1 text-xs text-slate-500">Kosongkan untuk diambil otomatis dari awal isi artikel.</p>
        <FieldError id="excerpt-err" message={err.excerpt} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="coverImageUrl" className="block text-sm font-medium">Gambar sampul</label>
          <div className="flex gap-2">
            <input id="coverImageUrl" name="coverImageUrl" value={cover} onChange={(e) => setCover(e.target.value)} maxLength={500}
              placeholder="Unggah, atau tempel URL https://…" aria-invalid={!!err.coverImageUrl} aria-describedby="cover-err" className={input} />
            <button type="button" onClick={() => setPickCover(true)} className="mt-1 shrink-0 rounded-md border border-slate-300 bg-white px-3 text-sm hover:bg-slate-100">
              Pilih…
            </button>
          </div>
          {cover && (
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
              <img src={cover} alt="Pratinjau sampul" className="h-16 w-28 rounded border border-slate-200 object-cover" />
              <button type="button" onClick={() => setCover("")} className="text-sm text-red-700 hover:underline">Hapus sampul</button>
            </div>
          )}
          <FieldError id="cover-err" message={err.coverImageUrl} />
        </div>
        <div>
          <label htmlFor="authorName" className="block text-sm font-medium">Nama penulis</label>
          <input id="authorName" name="authorName" defaultValue={v?.authorName ?? article?.authorName ?? defaultAuthor} maxLength={100}
            aria-invalid={!!err.authorName} aria-describedby="author-err" className={input} />
          <FieldError id="author-err" message={err.authorName} />
        </div>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-3">
        <label className="flex items-start gap-2 text-sm font-medium">
          <input type="checkbox" name="featured" value="on" className="mt-1"
            defaultChecked={v ? v.featured === "on" : (article?.featured ?? false)} />
          <span>
            Jadikan berita pilihan
            <span className="mt-0.5 block text-xs font-normal text-slate-500">
              Tampil di bagian “Pilihan” pada beranda. Tanpa tanda ini, bagian itu diisi berita terbaru yang belum tampil di tempat lain.
            </span>
          </span>
        </label>
      </div>

      <MediaPicker open={pickCover} onClose={() => setPickCover(false)} title="Gambar sampul"
        onPick={(img) => { setCover(img.url); setPickCover(false); }} />

      <div>
        <span className="block text-sm font-medium" id="body-label">Isi artikel</span>
        <div className="mt-1">
          <RichEditor initial={article?.body} invalid={!!err.body} describedBy="body-err" />
        </div>
        <FieldError id="body-err" message={err.body} />
      </div>

      <div className="flex items-center gap-3 border-t border-slate-200 pt-5">
        <button type="submit" disabled={pending}
          className="rounded-md bg-slate-900 px-5 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-60">
          {pending ? "Menyimpan…" : isFuture && status === "PUBLISHED" ? "Simpan & jadwalkan" : "Simpan"}
        </button>
        <a href="/admin" className="text-sm text-slate-600 hover:underline">Batal</a>
      </div>
    </form>
  );
}
