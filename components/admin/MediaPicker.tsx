"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMediaEndpoint } from "@/components/admin/MediaEndpoint";
import { Modal } from "@/components/admin/Modal";
import type { MediaItem, MediaPage } from "@/types/admin.types";


export interface PickedImage {
  url: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

/**
 * Upload a new image or choose one from the library. For images inside an article the alt text is required
 * (screen readers and SEO); for a cover image it is not asked.
 */
export function MediaPicker({
  open,
  onClose,
  onPick,
  askAlt,
  title = "Pilih gambar",
}: {
  open: boolean;
  onClose: () => void;
  onPick: (img: PickedImage) => void;
  askAlt?: boolean;
  title?: string;
}) {
  const MEDIA_API = useMediaEndpoint();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [chosen, setChosen] = useState<MediaItem | null>(null);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (p: number) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${MEDIA_API}?page=${p}`, { cache: "no-store" });
      const data = (await res.json()) as MediaPage & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Gagal memuat pustaka gambar.");
      setItems((cur) => (p === 1 ? data.items : [...cur, ...data.items]));
      setTotal(data.total);
      setPage(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat pustaka gambar.");
    } finally {
      setBusy(false);
    }
  }, [MEDIA_API]);

  useEffect(() => {
    if (open) {
      setChosen(null);
      setAlt("");
      setCaption("");
      void load(1);
    }
  }, [open, load]);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(MEDIA_API, { method: "POST", body });
      const data = (await res.json()) as MediaItem & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Gagal mengunggah gambar.");
      setItems((cur) => [data, ...cur]);
      setTotal((t) => t + 1);
      setChosen(data);
      setAlt((a) => a || data.originalName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengunggah gambar.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const needsAlt = askAlt && !alt.trim();

  return (
    <Modal open={open} onClose={onClose} title={title} wide>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-slate-900">
          Unggah gambar
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="sr-only"
            onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
        </label>
        <span className="text-xs text-slate-500">JPEG, PNG, GIF, atau WebP · maksimal 8 MB</span>
        {busy && <span role="status" className="text-sm text-slate-600">Memproses…</span>}
      </div>
      {error && <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

      <ul className="mt-4 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4" aria-label="Pustaka gambar">
        {items.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => { setChosen(m); setAlt((a) => a || m.originalName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")); }}
              aria-pressed={chosen?.id === m.id} aria-label={m.originalName}
              className={`block aspect-square w-full overflow-hidden rounded-md border-2 bg-slate-100 ${chosen?.id === m.id ? "border-blue-600" : "border-transparent hover:border-slate-300"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails */}
              <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {!busy && items.length === 0 && !error && <p className="mt-4 text-sm text-slate-600">Belum ada gambar. Unggah yang pertama.</p>}
      {items.length < total && (
        <button type="button" onClick={() => void load(page + 1)} disabled={busy} className="mt-3 text-sm text-blue-700 hover:underline disabled:opacity-50">
          Muat lebih banyak ({total - items.length} lagi)
        </button>
      )}

      {chosen && (
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
          {askAlt && (
            <>
              <div>
                <label htmlFor="img-alt" className="block text-sm font-medium">Teks alternatif (wajib)</label>
                <input id="img-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" aria-describedby="img-alt-hint" />
                <p id="img-alt-hint" className="mt-1 text-xs text-slate-500">Jelaskan isi gambar singkat; dibaca pembaca layar dan mesin pencari.</p>
              </div>
              <div>
                <label htmlFor="img-caption" className="block text-sm font-medium">Keterangan gambar (opsional)</label>
                <input id="img-caption" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={200}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
              </div>
            </>
          )}
          <button type="button" disabled={needsAlt}
            onClick={() => onPick({ url: chosen.url, width: chosen.width, height: chosen.height, alt: alt.trim(), caption: caption.trim() })}
            className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50">
            {askAlt ? "Sisipkan ke artikel" : "Pakai gambar ini"}
          </button>
        </div>
      )}
    </Modal>
  );
}
