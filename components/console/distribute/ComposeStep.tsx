"use client";

import { useState, type FormEvent } from "react";
import { MediaEndpointProvider } from "@/components/admin/MediaEndpoint";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { RichEditor } from "@/components/admin/RichEditor";
import { buttonClass, cardClass, errorClass, fieldClass, hintClass, labelClass } from "@/components/ui/styles";
import { Notice } from "@/components/ui/ui";
import type { RewriteProblem } from "@/lib/console/rewrite";
import { POSITIONS } from "@/lib/position";
import { BrandPicker } from "./BrandPicker";
import type { DistributeBrand, PositionMode } from "./model";

/**
 * Step 1: the story on the left, the settings and the main button in a side panel that stays in view.
 * The step stays mounted while hidden so nothing typed is ever lost when moving between steps.
 */
export function ComposeStep({
  hidden,
  brands,
  chosen,
  onToggleBrand,
  title,
  onTitle,
  cover,
  onCover,
  positionMode,
  onPositionMode,
  problem,
  pending,
  busy,
  onSubmit,
}: {
  hidden: boolean;
  brands: DistributeBrand[];
  chosen: string[];
  onToggleBrand: (slug: string) => void;
  title: string;
  onTitle: (value: string) => void;
  cover: string;
  onCover: (url: string) => void;
  positionMode: PositionMode;
  onPositionMode: (mode: PositionMode) => void;
  problem: RewriteProblem | null;
  pending: boolean;
  /** Something else is writing or saving: a new run has to wait. */
  busy: boolean;
  onSubmit: (data: FormData) => void;
}) {
  const [note, setNote] = useState("");
  const [cite, setCite] = useState(false);
  const [sourceLabel, setSourceLabel] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [pickCover, setPickCover] = useState(false);
  // Images are uploaded into the first chosen brand's library; saving copies them into the others.
  const library = chosen[0] ?? brands[0]?.slug ?? "";

  function submit(e: FormEvent<HTMLFormElement>) {
    // Dialogs of the editor have their own forms, whose submit events bubble up to this one.
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    // Sent by hand instead of `action=`, which would reset every field after each run.
    if (!pending && !busy && chosen.length > 0) onSubmit(new FormData(e.currentTarget));
  }

  return (
    <MediaEndpointProvider value={`/files/${library}`}>
      <form onSubmit={submit} hidden={hidden} noValidate>
        {problem && <Notice tone="danger" className="mb-4">{problem.error}</Notice>}
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {/* The editor's toolbar sticks below the top bar. */}
          <div className={`${cardClass} min-w-0 space-y-5 p-5 [&_.rte>[role=toolbar]]:top-16`}>
            <div>
              <label htmlFor="title" className={labelClass}>Judul berita</label>
              <input
                id="title"
                name="title"
                value={title}
                onChange={(e) => onTitle(e.target.value)}
                maxLength={300}
                required
                className={`${fieldClass} py-2.5 text-lg font-semibold`}
                aria-invalid={!!problem?.fields?.title}
              />
              {problem?.fields?.title && <p className={errorClass}>{problem.fields.title}</p>}
            </div>
            <div>
              <span className={labelClass}>Isi berita</span>
              <p className="mb-2 text-xs leading-5 text-slate-500">
                Gambar yang disisipkan masuk ke pustaka brand pertama yang dipilih, lalu disalin saat disimpan.
              </p>
              <RichEditor initial={undefined} invalid={!!problem?.fields?.body} />
              {problem?.fields?.body && <p className={errorClass}>{problem.fields.body}</p>}
            </div>
            <div>
              <label htmlFor="note" className={labelClass}>
                Catatan untuk AI <span className="font-normal text-slate-500">(opsional)</span>
              </label>
              <input id="note" name="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="Contoh: tekankan dampaknya bagi warga" className={fieldClass} />
              {problem?.fields?.note && <p className={errorClass}>{problem.fields.note}</p>}
            </div>
          </div>

          <aside aria-label="Pengaturan" className={`${cardClass} flex flex-col lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]`}>
            <div className="relative min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
              <BrandPicker brands={brands} chosen={chosen} onToggle={onToggleBrand} error={problem?.fields?.brands} />

              <div>
                <span className={labelClass}>
                  Gambar sampul <span className="font-normal text-slate-500">(opsional)</span>
                </span>
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element -- console preview of a library image
                  <img src={cover} alt="Pratinjau sampul" className="mt-2 aspect-video w-full rounded-lg border border-slate-200 object-cover" />
                ) : (
                  <p className={hintClass}>Kosong: memakai gambar pertama di isi berita.</p>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={() => setPickCover(true)} className={buttonClass("secondary", "sm")}>
                    {cover ? "Ganti" : "Pilih atau unggah"}
                  </button>
                  {cover && (
                    <button type="button" onClick={() => onCover("")} className={buttonClass("danger", "sm")}>
                      Hapus
                    </button>
                  )}
                </div>
                <MediaPicker
                  open={pickCover}
                  onClose={() => setPickCover(false)}
                  title="Gambar sampul"
                  onPick={(img) => {
                    onCover(img.url);
                    setPickCover(false);
                  }}
                />
              </div>

              <div>
                <label htmlFor="position-mode" className={labelClass}>Posisi di beranda</label>
                <select id="position-mode" value={positionMode} onChange={(e) => onPositionMode(e.target.value as PositionMode)} className={fieldClass}>
                  <option value="ai">AI memilih: pilihan atau biasa</option>
                  {POSITIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label} di semua brand</option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-slate-500">Bisa diubah per brand di langkah Periksa.</p>
              </div>

              <div>
                <label className="flex items-center gap-2.5 text-sm font-medium">
                  <input type="checkbox" className="size-4 accent-indigo-600" checked={cite} onChange={(e) => setCite(e.target.checked)} />
                  Cantumkan sumber
                </label>
                {/* Unmounted when off, so an unticked source is never sent. */}
                {cite && (
                  <div className="mt-3 space-y-3">
                    <div>
                      <label htmlFor="sourceLabel" className={labelClass}>Nama sumber</label>
                      <input id="sourceLabel" name="sourceLabel" value={sourceLabel} onChange={(e) => setSourceLabel(e.target.value)} maxLength={150} placeholder="Siaran pers Dinas Perhubungan" className={fieldClass} />
                    </div>
                    <div>
                      <label htmlFor="sourceUrl" className={labelClass}>
                        Tautan <span className="font-normal text-slate-500">(opsional)</span>
                      </label>
                      <input id="sourceUrl" name="sourceUrl" type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} maxLength={500} placeholder="https://…" className={fieldClass} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 p-4">
              <button type="submit" disabled={pending || busy || chosen.length === 0} className={`${buttonClass("primary")} w-full py-2.5`}>
                {pending ? "AI sedang menulis…" : chosen.length ? `Buat ${chosen.length} versi` : "Buat versi"}
              </button>
              <p role="status" className="mt-2 text-center text-xs text-slate-500">
                {pending ? "Bisa memakan waktu hingga satu menit." : chosen.length === 0 ? "Pilih minimal satu brand." : "Belum ada yang diterbitkan di langkah ini."}
              </p>
            </div>
          </aside>
        </div>
      </form>
    </MediaEndpointProvider>
  );
}
