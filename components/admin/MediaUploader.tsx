"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { buttonClass } from "@/components/ui/styles";
import { Notice } from "@/components/ui/ui";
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
      <label className={`${buttonClass("primary")} cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600`}>
        {busy ? "Mengunggah…" : "Unggah gambar"}
        <input ref={ref} type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/gif,image/webp" className="sr-only"
          onChange={(e) => e.target.files?.length && void send(e.target.files)} />
      </label>
      <span className="mt-1.5 block text-xs text-slate-500">JPEG, PNG, GIF, atau WebP · maksimal 8 MB per file</span>
      {message && (
        <Notice tone={message.ok ? "success" : "danger"} className="mt-3">{message.text}</Notice>
      )}
    </div>
  );
}
