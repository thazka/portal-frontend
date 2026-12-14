import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, adminApi } from "@/lib/admin/api";
import { resolveBrandByHost } from "@/lib/tenant";
import type { AdminUser } from "@/types/admin.types";

export const SESSION_COOKIE = "portal_session";
export const ADMIN_PATH = "/admin";

export function sessionCookieOptions(expires?: Date) {
  return {
    httpOnly: true, // not readable by scripts: an XSS cannot steal the session
    secure: process.env.PUBLIC_SCHEME === "https",
    sameSite: "lax" as const,
    path: ADMIN_PATH, // the browser never sends it to public pages
    ...(expires ? { expires } : { maxAge: 0 }),
  };
}

/**
 * The brand of the current request, from the Host header (same source as the proxy).
 * Server actions use this instead of any value sent by the browser.
 */
export async function currentSite(): Promise<string> {
  const host = (await headers()).get("host") ?? "";
  const brand = await resolveBrandByHost(host);
  if (!brand) redirect("/");
  return brand.slug;
}

/** The logged-in user of this brand, or null. Cached per request. */
export const getSession = cache(async (site: string): Promise<{ user: AdminUser; token: string } | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return { user: await adminApi.me(site, token), token };
  } catch (e) {
    // 401: expired or revoked. 403: a session of another brand. Both mean "log in again".
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
    throw e;
  }
});

/** Call at the top of every admin page and action: layouts alone are not a security boundary. */
export async function requireSession(site: string) {
  const session = await getSession(site);
  if (!session) redirect(`${ADMIN_PATH}/login`);
  return session;
}
