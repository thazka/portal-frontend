"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, adminApi } from "@/lib/admin/api";
import { refreshPublic } from "@/lib/admin/revalidate";
import { ADMIN_PATH, SESSION_COOKIE, currentSite, requireSession, sessionCookieOptions } from "@/lib/admin/session";
import type { Block } from "@/types/api.types";

export interface FormState {
  error?: string;
  /** Kept so a failed login does not clear the e-mail field (React resets forms after an action). */
  email?: string;
  fields?: Record<string, string>;
}

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

/** Client address as set by the reverse proxy (it overwrites anything the browser sent). */
async function clientIp(): Promise<string | undefined> {
  const xff = (await headers()).get("x-forwarded-for");
  return xff?.split(",").pop()?.trim() || undefined;
}

export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const email = str(form.get("email")).trim();
  const password = str(form.get("password"));
  if (!email || !password) return { error: "Isi email dan kata sandi.", email };

  let session;
  try {
    session = await adminApi.login(site, email, password, await clientIp());
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 429) return { error: "Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi.", email };
      if (e.status === 401) return { error: "Email atau kata sandi salah.", email };
    }
    console.error("login failed", e);
    return { error: "Layanan sedang bermasalah. Coba lagi sebentar.", email };
  }

  (await cookies()).set(SESSION_COOKIE, session.token, sessionCookieOptions(new Date(session.expiresAt)));
  redirect(ADMIN_PATH);
}

export async function logoutAction(): Promise<void> {
  const site = await currentSite();
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    // Revoke on the server too, so a copied token stops working. A failure must not block the logout.
    await adminApi.logout(site, token).catch((e) => console.error("logout failed", e));
  }
  jar.set(SESSION_COOKIE, "", sessionCookieOptions());
  redirect(`${ADMIN_PATH}/login`);
}

function parseBody(raw: string): Block[] | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    return data.map((b) => ({
      type: b?.type === "heading" ? "heading" : "paragraph",
      text: typeof b?.text === "string" ? b.text : "",
    }));
  } catch {
    return null;
  }
}

export async function saveArticleAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);

  const id = str(form.get("id"));
  const body = parseBody(str(form.get("body")) || "[]");
  if (!body) return { error: "Isi artikel tidak valid. Muat ulang halaman lalu coba lagi." };

  const payload = {
    title: str(form.get("title")),
    slug: str(form.get("slug")),
    excerpt: str(form.get("excerpt")),
    categorySlug: str(form.get("categorySlug")),
    coverImageUrl: str(form.get("coverImageUrl")),
    authorName: str(form.get("authorName")),
    status: str(form.get("status")),
    body,
  };

  let saved;
  let previous;
  try {
    if (id) {
      previous = await adminApi.get(site, token, id); // old slug/category: their pages must refresh too
      saved = await adminApi.update(site, token, id, payload);
    } else {
      saved = await adminApi.create(site, token, payload);
    }
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(`${ADMIN_PATH}/login`);
      if (e.status === 404) redirect(ADMIN_PATH);
      if (e.status === 403) return { error: "Anda tidak punya izin mengubah artikel ini." };
      if (e.status === 422 || e.status === 409) return { fields: e.fields, error: "Periksa kembali isian yang ditandai." };
    }
    console.error("save article failed", e);
    return { error: "Gagal menyimpan. Coba lagi sebentar." };
  }

  refreshPublic(site, [saved.slug, previous?.slug], [saved.categorySlug, previous?.categorySlug]);
  redirect(`${ADMIN_PATH}?notice=saved`);
}

export async function deleteArticleAction(form: FormData): Promise<void> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  const id = str(form.get("id"));
  if (!id) redirect(ADMIN_PATH);

  try {
    const removed = await adminApi.remove(site, token, id);
    refreshPublic(site, [removed.slug], [removed.categorySlug]);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect(`${ADMIN_PATH}/login`);
    if (e instanceof ApiError && (e.status === 403 || e.status === 404)) redirect(`${ADMIN_PATH}?notice=denied`);
    throw e;
  }
  redirect(`${ADMIN_PATH}?notice=deleted`);
}
