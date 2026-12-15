"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useMediaEndpoint } from "@/components/admin/MediaEndpoint";

/** Upload button of the media page: sends the file, then refreshes the server-rendered grid. */
export function MediaUploader() {
  const router = useRouter();
  const endpoint = useMediaEndpoint();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function send(files: FileList) {
    setBusy(true);
    setMessage(null);
    let done = 0;
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch(endpoint, { method: "POST", body });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setMessage({ ok: false, text: `${file.name}: ${data?.error ?? "gagal diunggah."}` });
        break;
      }
      done++;
    }
    if (done > 0) {
      if (!files.length || done === files.length) setMessage({ ok: true, text: `${done} gambar diunggah.` });
      router.refresh();
    }
    setBusy(false);
    if (ref.current) ref.current.value = "";
  }

  return (
    <div>
      <label className="inline-flex cursor-pointer items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-slate-900">
        {busy ? "Mengunggah…" : "Unggah gambar"}
        <input ref={ref} type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/gif,image/webp" className="sr-only"
          onChange={(e) => e.target.files?.length && void send(e.target.files)} />
      </label>
      <span className="ml-3 text-xs text-slate-500">JPEG, PNG, GIF, atau WebP · maksimal 8 MB per file</span>
      {message && (
        <p role={message.ok ? "status" : "alert"} className={`mt-3 rounded-md px-3 py-2 text-sm ${message.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
