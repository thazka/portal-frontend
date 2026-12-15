import { NextResponse, type NextRequest } from "next/server";
import { consoleHost } from "@/lib/console/host";
import { normalizeHost, resolveBrandByHost } from "@/lib/tenant";

/**
 * Multi-tenant entry point: maps the request host to a brand and rewrites the URL to the
 * internal route /sites/{brandSlug}/... Visitors never see the /sites prefix.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The internal tenant routes must not be reachable directly (duplicate content, brand spoofing).
  if (isInternal(pathname, "/sites") || isInternal(pathname, "/manage") || isInternal(pathname, "/console")) {
    return new NextResponse("Not found", { status: 404 });
  }

  // The platform console lives on its own host, outside every brand: same rewrite idea, never indexed.
  const consoleName = consoleHost();
  if (consoleName && normalizeHost(request.headers.get("host") ?? "") === consoleName) {
    const url = request.nextUrl.clone();
    url.pathname = `/console${pathname === "/" ? "" : pathname}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    res.headers.set("Referrer-Policy", "same-origin");
    res.headers.set("X-Frame-Options", "DENY");
    return res;
  }

  let brand;
  try {
    brand = await resolveBrandByHost(request.headers.get("host") ?? "");
  } catch (error) {
    console.error("tenant lookup failed", error);
    return new NextResponse("Service temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "10" },
    });
  }

  if (!brand) return new NextResponse("Unknown site", { status: 404 });

  const url = request.nextUrl.clone();

  // Admin of this brand: /admin/... on the brand's own host. The brand comes from the Host header only,
  // so a session can never be used against another brand's admin.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    url.pathname = `/manage/${brand.slug}${pathname.slice("/admin".length)}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    res.headers.set("Referrer-Policy", "same-origin");
    res.headers.set("X-Frame-Options", "DENY"); // the admin must not be embeddable (clickjacking)
    return res;
  }

  url.pathname = `/sites/${brand.slug}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

const isInternal = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export const config = {
  // Skip internal Next.js routes and the root-level icon: they are shared by all brands, not tenant pages.
  matcher: [{ source: "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|healthz|media).*)" }],
};
