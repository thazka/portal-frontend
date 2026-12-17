import { ApiError } from "@/lib/admin/api";
import type { Variant } from "@/lib/console/api";

/** What the editor sends to have a story written for several brands. */
export interface RewritePayload {
  title: string;
  body: Record<string, unknown>;
  brands: string[];
  note?: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

/** One line of the streamed answer. */
export type RewriteEvent =
  | { type: "start" }
  | { type: "variant"; variant: Variant; categories: { slug: string; name: string }[] }
  | { type: "failure"; failure: { brand: string; message: string } }
  | { type: "done" };

export interface RewriteProblem {
  error: string;
  fields?: Record<string, string>;
}

/** The message an editor sees when the rewrite could not start. */
export function rewriteProblem(e: unknown): RewriteProblem {
  if (e instanceof ApiError) {
    if (e.status === 422) return { error: "Periksa kembali isian yang ditandai.", fields: e.fields };
    if (e.status === 429) return { error: "Terlalu banyak permintaan. Tunggu beberapa menit lalu coba lagi." };
    if (e.code === "ai_not_configured") return { error: "Penulisan ulang AI belum diaktifkan di server (GEMINI_API_KEY belum diisi)." };
  }
  console.error("rewrite failed", e);
  return { error: "Gagal menghubungi layanan. Coba lagi sebentar." };
}
