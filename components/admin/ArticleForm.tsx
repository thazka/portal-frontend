"use client";

import { useActionState, useRef, useState } from "react";
import { saveArticleAction, type FormState } from "@/app/manage/[site]/actions";
import type { AdminArticle } from "@/types/admin.types";
import type { Block, Category } from "@/types/api.types";

const initial: FormState = {};
const input = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2";

interface Row extends Block {
  key: number;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-1 text-sm text-red-700">
      {message}
    </p>
  ) : null;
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
  const nextKey = useRef(0);
  const makeRow = (b: Block): Row => ({ ...b, key: nextKey.current++ });
  const [rows, setRows] = useState<Row[]>(() =>
    article?.body?.length ? article.body.map(makeRow) : [makeRow({ type: "paragraph", text: "" })],
  );
  const err = state.fields ?? {};

  const update = (key: number, patch: Partial<Block>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (index: number, dir: -1 | 1) =>
    setRows((rs) => {
      const to = index + dir;
      if (to < 0 || to >= rs.length) return rs;
      const copy = [...rs];
      [copy[index], copy[to]] = [copy[to], copy[index]];
      return copy;
    });

  return (
    <form action={action} className="space-y-5" noValidate>
      {article && <input type="hidden" name="id" value={article.id} />}
      <input type="hidden" name="body" value={JSON.stringify(rows.map(({ type, text }) => ({ type, text })))} />

      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium">Judul</label>
        <input id="title" name="title" defaultValue={article?.title} required maxLength={200}
          aria-invalid={!!err.title} aria-describedby="title-err" className={input} />
        <FieldError id="title-err" message={err.title} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="categorySlug" className="block text-sm font-medium">Kategori</label>
          <select id="categorySlug" name="categorySlug" defaultValue={article?.categorySlug ?? ""} required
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
          <select id="status" name="status" defaultValue={article?.status ?? "DRAFT"}
            aria-invalid={!!err.status} aria-describedby="status-err" className={input}>
            <option value="DRAFT">Draf</option>
            <option value="REVIEW">Menunggu tinjauan</option>
            {canPublish && <option value="PUBLISHED">Terbit</option>}
          </select>
          <FieldError id="status-err" message={err.status} />
        </div>
      </div>

      <div>
        <label htmlFor="slug" className="block text-sm font-medium">Slug (alamat artikel)</label>
        <input id="slug" name="slug" defaultValue={article?.slug} maxLength={120} placeholder="kosongkan untuk dibuat dari judul"
          aria-invalid={!!err.slug} aria-describedby="slug-err slug-hint" className={input} />
        <p id="slug-hint" className="mt-1 text-xs text-slate-500">
          Mengubah slug artikel yang sudah terbit mengubah alamatnya; tautan lama berhenti bekerja.
        </p>
        <FieldError id="slug-err" message={err.slug} />
      </div>

      <div>
        <label htmlFor="excerpt" className="block text-sm font-medium">Ringkasan</label>
        <textarea id="excerpt" name="excerpt" rows={3} maxLength={400} defaultValue={article?.excerpt}
          aria-invalid={!!err.excerpt} aria-describedby="excerpt-err" className={input} />
        <FieldError id="excerpt-err" message={err.excerpt} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="coverImageUrl" className="block text-sm font-medium">Gambar sampul (URL)</label>
          <input id="coverImageUrl" name="coverImageUrl" type="url" defaultValue={article?.coverImageUrl} maxLength={500}
            placeholder="https://…" aria-invalid={!!err.coverImageUrl} aria-describedby="cover-err" className={input} />
          <FieldError id="cover-err" message={err.coverImageUrl} />
        </div>
        <div>
          <label htmlFor="authorName" className="block text-sm font-medium">Nama penulis</label>
          <input id="authorName" name="authorName" defaultValue={article?.authorName ?? defaultAuthor} maxLength={100}
            aria-invalid={!!err.authorName} aria-describedby="author-err" className={input} />
          <FieldError id="author-err" message={err.authorName} />
        </div>
      </div>

      <fieldset aria-describedby="body-err">
        <legend className="text-sm font-medium">Isi artikel</legend>
        <ul className="mt-2 space-y-3">
          {rows.map((r, i) => (
            <li key={r.key} className="rounded-md border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <label className="sr-only" htmlFor={`type-${r.key}`}>Jenis blok {i + 1}</label>
                <select id={`type-${r.key}`} value={r.type} onChange={(e) => update(r.key, { type: e.target.value as Block["type"] })}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1">
                  <option value="paragraph">Paragraf</option>
                  <option value="heading">Subjudul</option>
                </select>
                <span className="ml-auto flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Naikkan blok ${i + 1}`}
                    className="rounded border border-slate-300 px-2 py-1 hover:bg-slate-100 disabled:opacity-40">↑</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Turunkan blok ${i + 1}`}
                    className="rounded border border-slate-300 px-2 py-1 hover:bg-slate-100 disabled:opacity-40">↓</button>
                  <button type="button" onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : rs))}
                    disabled={rows.length === 1} aria-label={`Hapus blok ${i + 1}`}
                    className="rounded border border-slate-300 px-2 py-1 text-red-700 hover:bg-red-50 disabled:opacity-40">Hapus</button>
                </span>
              </div>
              <label className="sr-only" htmlFor={`text-${r.key}`}>Isi blok {i + 1}</label>
              <textarea id={`text-${r.key}`} value={r.text} onChange={(e) => update(r.key, { text: e.target.value })}
                rows={r.type === "heading" ? 1 : 5} maxLength={10000}
                className={`mt-2 w-full rounded-md border border-slate-300 px-3 py-2 ${r.type === "heading" ? "font-semibold" : ""}`} />
            </li>
          ))}
        </ul>
        <div className="mt-2 flex gap-2 text-sm">
          <button type="button" onClick={() => setRows((rs) => [...rs, makeRow({ type: "paragraph", text: "" })])}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-100">+ Paragraf</button>
          <button type="button" onClick={() => setRows((rs) => [...rs, makeRow({ type: "heading", text: "" })])}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-100">+ Subjudul</button>
        </div>
        <FieldError id="body-err" message={err.body} />
      </fieldset>

      <div className="flex items-center gap-3 border-t border-slate-200 pt-5">
        <button type="submit" disabled={pending}
          className="rounded-md bg-slate-900 px-5 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-60">
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
        <a href="/admin" className="text-sm text-slate-600 hover:underline">Batal</a>
      </div>
    </form>
  );
}
