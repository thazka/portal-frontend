import type { NextRequest } from "next/server";

const API_URL = process.env.API_URL ?? "http://localhost:8080";

// Same checks as the API: nothing else is ever forwarded, so this cannot be pointed at another URL.
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FILE = /^[a-f0-9]{32}\.(jpg|png|gif|webp)$/;
const FORWARD_REQUEST = ["range", "if-none-match", "if-modified-since"];
const FORWARD_RESPONSE = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "last-modified",
  "etag",
  "cache-control",
  "x-content-type-options",
  "content-security-policy",
];

/**
 * Public images of a brand. The files live behind the API; this route hands them to the browser under the
 * brand's own domain (so image URLs stay `/media/...` on every host) and reads API_URL at run time.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await ctx.params;
  if (!SLUG.test(slug) || !FILE.test(file)) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = {};
  for (const h of FORWARD_REQUEST) {
    const v = req.headers.get(h);
    if (v) headers[h] = v;
  }
  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/media/${slug}/${file}`, { headers, cache: "no-store" });
  } catch (e) {
    console.error("media upstream failed", e);
    return new Response("Bad gateway", { status: 502 });
  }
  if (upstream.status !== 200 && upstream.status !== 206 && upstream.status !== 304) {
    return new Response("Not found", { status: 404 });
  }
  const out = new Headers();
  for (const h of FORWARD_RESPONSE) {
    const v = upstream.headers.get(h);
    if (v) out.set(h, v);
  }
  return new Response(upstream.status === 304 ? null : upstream.body, { status: upstream.status, headers: out });
}
