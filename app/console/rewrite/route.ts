import { NextResponse, type NextRequest } from "next/server";
import { ApiError } from "@/lib/admin/api";
import { consoleApi, type Variant } from "@/lib/console/api";
import { consoleHost } from "@/lib/console/host";
import { readLines } from "@/lib/console/ndjson";
import { rewriteProblem, type RewriteEvent, type RewritePayload } from "@/lib/console/rewrite";
import { CONSOLE_COOKIE } from "@/lib/console/session";
import { normalizeHost } from "@/lib/tenant";

// Streams the AI rewrite to the console, one version per line. A route handler rather than a server action
// because actions answer only once, and the browser runs them one at a time.
const API_URL = process.env.API_URL ?? "http://localhost:8080";
const MAX_BYTES = 1 << 20;
const noStore = { "Cache-Control": "no-store" };

const refuse = (status: number, error: string, fields?: Record<string, string>) =>
  NextResponse.json({ error, fields }, { status, headers: noStore });

/** The session cookie alone must not be enough: the request has to come from the console's own pages. */
function sameOrigin(req: NextRequest): boolean {
  try {
    return new URL(req.headers.get("origin") ?? "").host === req.headers.get("host");
  } catch {
    return false;
  }
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function parsePayload(raw: string): RewritePayload | null {
  try {
    const d = JSON.parse(raw) as Partial<RewritePayload> | null;
    if (!d || typeof d.body !== "object" || !d.body || !Array.isArray(d.brands) || !d.brands.every((b) => typeof b === "string")) return null;
    return {
      title: text(d.title),
      body: d.body,
      brands: d.brands,
      note: text(d.note) || undefined,
      sourceLabel: text(d.sourceLabel) || undefined,
      sourceUrl: text(d.sourceUrl) || undefined,
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const host = normalizeHost(req.headers.get("host") ?? "");
  if (!consoleHost() || host !== consoleHost()) return refuse(404, "Tidak ditemukan.");
  if (!sameOrigin(req)) return refuse(403, "Permintaan ditolak.");
  const token = req.cookies.get(CONSOLE_COOKIE)?.value;
  if (!token) return refuse(401, "Sesi berakhir. Masuk lagi.");

  const raw = await req.text();
  if (raw.length > MAX_BYTES) return refuse(413, "Naskah terlalu besar.");
  const payload = parsePayload(raw);
  if (!payload) return refuse(400, "Data tidak valid. Muat ulang halaman lalu coba lagi.");

  // The API checks the session, that the account is a platform one, and every field.
  const upstream = await fetch(`${API_URL}/v1/platform/distribution/rewrite`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/x-ndjson" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: req.signal, // closing the page stops the model calls
  }).catch((e) => {
    console.error("rewrite request failed", e);
    return null;
  });
  if (!upstream) return refuse(502, "Gagal menghubungi layanan. Coba lagi sebentar.");
  if (upstream.status === 401 || upstream.status === 403) return refuse(401, "Sesi berakhir. Masuk lagi.");
  if (!upstream.ok || !upstream.body) {
    const data = (await upstream.json().catch(() => null)) as { error?: { code?: string; message?: string; fields?: Record<string, string> } } | null;
    const problem = rewriteProblem(new ApiError(upstream.status, data?.error?.code ?? "error", data?.error?.message ?? "", data?.error?.fields));
    return refuse(upstream.status, problem.error, problem.fields);
  }

  const source = upstream.body;
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: RewriteEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      // Headers leave with the first bytes: send some at once, so the page can show the list being written.
      send({ type: "start" });
      try {
        await readLines<{ type: string; variant?: Variant; failure?: { brand: string; message: string } }>(source, async (line) => {
          if (line.type === "variant" && line.variant) {
            // Each version carries its brand's categories, so it can be completed as soon as it appears.
            const categories = await consoleApi.categories(token, line.variant.brand).catch(() => []);
            send({ type: "variant", variant: line.variant, categories });
          } else if (line.type === "failure" && line.failure) {
            send({ type: "failure", failure: line.failure });
          } else if (line.type === "done") {
            send({ type: "done" });
          }
        });
        controller.close();
      } catch (e) {
        if (!req.signal.aborted) console.error("rewrite stream broke", e);
        controller.error(e);
      }
    },
  });
  return new Response(stream, {
    headers: { ...noStore, "Content-Type": "application/x-ndjson; charset=utf-8", "X-Accel-Buffering": "no" },
  });
}
