import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/admin/api";
import { consoleApi } from "@/lib/console/api";
import { consoleHost } from "@/lib/console/host";
import { normalizeHost } from "@/lib/tenant";
import type { AdminUser } from "@/types/admin.types";

export const CONSOLE_COOKIE = "portal_console";

export function consoleCookieOptions(expires?: Date) {
  return {
    httpOnly: true,
    secure: process.env.PUBLIC_SCHEME === "https",
    sameSite: "strict" as const, // the console is never opened from another site
    path: "/",
    ...(expires ? { expires } : { maxAge: 0 }),
  };
}

/** Server actions and route handlers run on any host the request names: refuse everything but the console host. */
export async function assertConsoleHost(): Promise<void> {
  const host = normalizeHost((await headers()).get("host") ?? "");
  if (!consoleHost() || host !== consoleHost()) redirect("/");
}

export const getConsoleSession = cache(async (): Promise<{ user: AdminUser; token: string } | null> => {
  const token = (await cookies()).get(CONSOLE_COOKIE)?.value;
  if (!token) return null;
  try {
    return { user: await consoleApi.me(token), token };
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
    throw e;
  }
});

/** Call at the top of every console page, action and handler: layouts alone are not a security boundary. */
export async function requireConsole() {
  await assertConsoleHost();
  const session = await getConsoleSession();
  if (!session) redirect("/login");
  return session;
}
