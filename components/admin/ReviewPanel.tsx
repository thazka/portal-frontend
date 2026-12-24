import { useActionState } from "react";
import { reviewArticleAction, type FormState } from "@/app/manage/[site]/actions";
import { buttonClass, cardClass, errorClass, fieldClass, hintClass, labelClass } from "@/components/ui/styles";
import { Badge, Notice } from "@/components/ui/ui";
import { formatDateTime } from "@/lib/format";
import { REVIEW_LABEL, STATUS_LABEL, type AdminArticle } from "@/types/admin.types";

const initial: FormState = {};

/**
 * Where the article stands on the desk: the revision note its writer has to act on, the editor's verdict,
 * and the history. It is its own form, so it sits outside the article form.
 */
export function ReviewPanel({ article, canPublish, dirty }: { article: AdminArticle; canPublish: boolean; dirty: boolean }) {
  const [state, action, pending] = useActionState(reviewArticleAction, initial);
  const history = article.reviews ?? [];
  const inReview = article.status === "REVIEW";
  const decide = canPublish && (inReview || article.status === "APPROVED");
  const returned = article.status === "DRAFT" && article.lastReview === "REVISION" ? history[0] : undefined;

  if (!decide && !returned && history.length === 0) return null;

  return (
    <section aria-labelledby="review-title" className={`${cardClass} mb-5 p-5`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="review-title" className="text-base font-semibold">Tinjauan</h2>
        <Badge tone={returned ? "danger" : inReview ? "warning" : article.status === "DRAFT" ? "neutral" : "info"}>
          {returned ? "Perlu revisi" : STATUS_LABEL[article.status]}
        </Badge>
      </div>

      {returned && (
        <Notice tone="warning" className="mt-3">
          <span className="block whitespace-pre-line">{returned.note}</span>
          <span className="mt-1 block text-xs">
            {returned.actorName} · {formatDateTime(returned.createdAt)}
          </span>
        </Notice>
      )}

      {decide && (
        <form action={action} className="mt-3">
          <input type="hidden" name="id" value={article.id} />
          <input type="hidden" name="updatedAt" value={article.updatedAt} />
          {state.error && <Notice tone="danger" className="mb-3">{state.error}</Notice>}
          <label htmlFor="note" className={labelClass}>Catatan untuk penulis</label>
          <textarea id="note" name="note" rows={3} maxLength={1000} defaultValue={state.values?.note}
            placeholder="Contoh: judul kurang spesifik, lengkapi kutipan narasumber."
            aria-invalid={!!state.fields?.note} aria-describedby="note-hint" className={fieldClass} />
          {state.fields?.note && <p role="alert" className={errorClass}>{state.fields.note}</p>}
          <p id="note-hint" className={hintClass}>
            {dirty
              ? "Simpan dulu perubahan Anda sebelum memutuskan."
              : inReview
                ? "Wajib diisi bila minta revisi. Artikel yang disetujui belum tayang sampai diterbitkan."
                : "Sudah disetujui. Untuk menayangkan, pilih status “Terbit” lalu simpan."}
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="submit" name="action" value="revise" disabled={pending || dirty} className={buttonClass("secondary")}>
              Minta revisi
            </button>
            {inReview && (
              <button type="submit" name="action" value="approve" disabled={pending || dirty} className={buttonClass("primary")}>
                Setujui
              </button>
            )}
          </div>
        </form>
      )}

      {history.length > 0 && (
        <details className="mt-3 border-t border-slate-100 pt-3">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">Riwayat ({history.length})</summary>
          <ol className="mt-2 space-y-2.5">
            {history.map((e) => (
              <li key={`${e.createdAt}-${e.action}`} className="text-sm">
                <p className="text-slate-800">
                  <span className="font-medium">{e.actorName}</span> {REVIEW_LABEL[e.action]}
                  <span className="text-xs text-slate-500"> · {formatDateTime(e.createdAt)}</span>
                </p>
                {e.note && <p className="mt-0.5 whitespace-pre-line text-slate-600">{e.note}</p>}
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
