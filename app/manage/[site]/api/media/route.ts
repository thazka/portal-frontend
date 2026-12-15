import { NextResponse, type NextRequest } from "next/server";
import { ApiError, adminApi, uploadMedia } from "@/lib/admin/api";
import { getSession } from "@/lib/admin/session";

// Browser-facing endpoints of the media picker. They live under /admin/api/media on the brand's own host,
// check the session cookie themselves and never expose the API token to the page.
const MAX_REQUEST_BYTES = 9 * 1024 * 1024;
const noStore = { "Cache-Control": "no-store" };

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ site: string }> }) {
  const { site } = await ctx.params;
  const session = await getSession(site);
  if (!session) return NextResponse.json({ error: "Sesi berakhir. Masuk lagi." }, { status: 401, headers: noStore });
  const page = Math.max(1, Number.parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10) || 1);
  try {
    return NextResponse.json(await adminApi.listMedia(site, session.token, page, 24), { headers: noStore });
  } catch (e) {
    console.error("list media failed", e);
    return NextResponse.json({ error: "Gagal memuat pustaka gambar." }, { status: 502, headers: noStore });
  }
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ site: string }> }) {
  const { site } = await ctx.params;
  if (!sameOrigin(req)) return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403, headers: noStore });
  const session = await getSession(site);
  if (!session) return NextResponse.json({ error: "Sesi berakhir. Masuk lagi." }, { status: 401, headers: noStore });

  const length = Number(req.headers.get("content-length") ?? "0");
  if (!length || length > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Ukuran file terlalu besar (maksimal 8 MB)." }, { status: 413, headers: noStore });
  }
  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "Kirim gambar sebagai form-data." }, { status: 400, headers: noStore });
  }
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Pilih file gambar." }, { status: 400, headers: noStore });
  }

  try {
    return NextResponse.json(await uploadMedia(site, session.token, file), { status: 201, headers: noStore });
  } catch (e) {
    if (e instanceof ApiError) {
      const msg: Record<number, string> = {
        413: "Ukuran file terlalu besar (maksimal 8 MB).",
        415: "Hanya gambar JPEG, PNG, GIF, atau WebP yang diterima.",
        422: "File bukan gambar yang valid.",
        401: "Sesi berakhir. Masuk lagi.",
      };
      return NextResponse.json({ error: msg[e.status] ?? "Gagal mengunggah gambar." }, { status: e.status, headers: noStore });
    }
    console.error("upload media failed", e);
    return NextResponse.json({ error: "Gagal mengunggah gambar." }, { status: 502, headers: noStore });
  }
}
