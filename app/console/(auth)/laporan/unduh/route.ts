import { NextResponse, type NextRequest } from "next/server";
import { API_URL } from "@/lib/admin/api";
import { requireConsole } from "@/lib/console/session";

const KEYS = ["from", "to", "brand", "status"] as const;

/** Fetches the workbook with the session's token, which the browser never sees. */
export async function GET(req: NextRequest) {
  const { token } = await requireConsole();
  const query = new URLSearchParams();
  for (const key of KEYS) {
    const value = req.nextUrl.searchParams.get(key);
    if (value) query.set(key, value);
  }
  const res = await fetch(`${API_URL}/v1/platform/reports/articles.xlsx?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch((e) => {
    console.error("report download failed", e);
    return null;
  });

  if (!res?.ok) {
    // A relative address: behind the proxy, req.url is not the host the browser used.
    return new NextResponse(null, { status: 303, headers: { Location: `/laporan?galat=${res?.status === 422 ? "besar" : "gagal"}` } });
  }
  return new NextResponse(res.body, {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition": res.headers.get("content-disposition") ?? "attachment",
      "Cache-Control": "no-store",
    },
  });
}
