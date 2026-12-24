import { NextResponse, type NextRequest } from "next/server";
import { ApiError, adminApi } from "@/lib/admin/api";
import { consoleApi } from "@/lib/console/api";
import { consoleHost } from "@/lib/console/host";
import { CONSOLE_COOKIE } from "@/lib/console/session";
import { normalizeHost } from "@/lib/tenant";

// Image library used by the console editor: the platform account works inside the brand named in the URL.
// Checks the session cookie itself and never hands the API token to the page.
const MAX_REQUEST_BYTES = 9 * 1024 * 1024;
const noStore = { "Cache-Control": "no-store" };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

async function authorize(req: NextRequest, brand: string): Promise<string | NextResponse> {
  const host = normalizeHost(req.headers.get("host") ?? "");
  if (!consoleHost() || host !== consoleHost() || !SLUG.test(brand)) return NextResponse.json({ error: "Tidak ditemukan." }, { status: 404, headers: noStore });
  const token = req.cookies.get(CONSOLE_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: "Sesi berakhir. Masuk lagi." }, { status: 401, headers: noStore });
  try {
    await consoleApi.me(token);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
      return NextResponse.json({ error: "Sesi berakhir. Masuk lagi." }, { status: 401, headers: noStore });
    }
    throw e;
  }
  return token;
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ brand: string }> }) {
  const { brand } = await ctx.params;
  const token = await authorize(req, brand);
  if (token instanceof NextResponse) return token;
  const page = Math.max(1, Number.parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10) || 1);
  try {
    return NextResponse.json(await adminApi.listMedia(brand, token, page, 24), { headers: noStore });
  } catch (e) {
    console.error("console list media failed", e);
    return NextResponse.json({ error: "Gagal memuat pustaka gambar." }, { status: 502, headers: noStore });
  }
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ brand: string }> }) {
  const { brand } = await ctx.params;
  if (!sameOrigin(req)) return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403, headers: noStore });
  const token = await authorize(req, brand);
  if (token instanceof NextResponse) return token;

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
    return NextResponse.json(await consoleApi.uploadMedia(brand, token, file), { status: 201, headers: noStore });
  } catch (e) {
    if (e instanceof ApiError) {
      const msg: Record<number, string> = {
        413: "Ukuran file terlalu besar (maksimal 8 MB).",
        415: "Hanya gambar JPEG, PNG, GIF, atau WebP yang diterima.",
        422: "File bukan gambar yang valid.",
        401: "Sesi berakhir. Masuk lagi.",
        404: "Portal tidak ditemukan.",
      };
      return NextResponse.json({ error: msg[e.status] ?? "Gagal mengunggah gambar." }, { status: e.status, headers: noStore });
    }
    console.error("console upload failed", e);
    return NextResponse.json({ error: "Gagal mengunggah gambar." }, { status: 502, headers: noStore });
  }
}
