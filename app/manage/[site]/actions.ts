"use server";

import { updateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, adminApi } from "@/lib/admin/api";
import type { CategoryState } from "@/components/ui/CategoryManager";
import { tags } from "@/lib/api";
import { refreshPublic } from "@/lib/admin/revalidate";
import { ADMIN_PATH, SESSION_COOKIE, currentSite, requireSession, sessionCookieOptions } from "@/lib/admin/session";
import { positionFlags, type Position } from "@/lib/position";

export interface FormState {
  error?: string;
  /** Kept so a failed login does not clear the e-mail field (React resets forms after an action). */
  email?: string;
  fields?: Record<string, string>;
  /** What the user typed, so a failed save does not wipe the form (React resets forms after an action). */
  values?: Record<string, string>;
  ok?: string;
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

/** The editor sends a document object; anything else is refused before it reaches the API. */
function parseBody(raw: string): Record<string, unknown> | null {
  try {
    const data: unknown = JSON.parse(raw);
    return data && typeof data === "object" && !Array.isArray(data) && (data as { type?: unknown }).type === "doc"
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

const ARTICLE_FIELDS = ["title", "slug", "excerpt", "categorySlug", "coverImageUrl", "authorName", "status", "publishedAt", "sourceName", "sourceUrl", "coverCredit", "priority"] as const;

export async function saveArticleAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);

  const values: Record<string, string> = {};
  for (const f of ARTICLE_FIELDS) values[f] = str(form.get(f));
  const chosen = str(form.get("position"));
  const position: Position = chosen === "headline" || chosen === "featured" ? chosen : "none";
  values.position = position;
  values.keywords = str(form.get("keywords"));

  const id = str(form.get("id"));
  const body = parseBody(str(form.get("body")) || '{"type":"doc","content":[]}');
  if (!body) return { values, error: "Isi artikel tidak valid. Muat ulang halaman lalu coba lagi." };

  const payload = {
    title: values.title,
    slug: values.slug,
    excerpt: values.excerpt,
    sourceName: values.sourceName,
    sourceUrl: values.sourceUrl,
    coverCredit: values.coverCredit,
    keywords: values.keywords.split("\n").filter((k) => k.trim()),
    categorySlug: values.categorySlug,
    coverImageUrl: values.coverImageUrl,
    authorName: values.authorName,
    ...positionFlags(position),
    status: values.status,
    priority: values.priority, // empty when the writer has no such field: the API keeps it
    publishedAt: values.publishedAt || null,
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
      if (e.status === 403) return { values, error: "Anda tidak punya izin mengubah artikel ini." };
      if (e.status === 422 || e.status === 409) return { values, fields: e.fields, error: "Periksa kembali isian yang ditandai." };
    }
    console.error("save article failed", e);
    return { values, error: "Gagal menyimpan. Coba lagi sebentar." };
  }

  refreshPublic(site, [saved.slug, previous?.slug], [saved.categorySlug, previous?.categorySlug]);
  redirect(`${ADMIN_PATH}?notice=saved`);
}

export async function reviewArticleAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  const id = str(form.get("id"));
  const decision = str(form.get("action"));
  const values = { note: str(form.get("note")) };
  if (!id) redirect(ADMIN_PATH);

  try {
    await adminApi.review(site, token, id, { action: decision, note: values.note, updatedAt: str(form.get("updatedAt")) });
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(`${ADMIN_PATH}/login`);
      if (e.status === 403 || e.status === 404) redirect(`${ADMIN_PATH}?notice=denied`);
      if (e.status === 409) return { values, error: "Artikel baru saja berubah. Muat ulang halaman, baca lagi, lalu putuskan." };
      if (e.status === 422) return { values, fields: e.fields };
    }
    console.error("review article failed", e);
    return { values, error: "Gagal menyimpan keputusan. Coba lagi sebentar." };
  }
  redirect(`${ADMIN_PATH}?notice=${decision === "approve" ? "approved" : "returned"}`);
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

// ---------------------------------------------------------------- categories

/** Runs one category change on the portal of this host, then refreshes its public menu and pages. */
async function changeCategories(run: (site: string, token: string) => Promise<unknown>): Promise<CategoryState> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  try {
    await run(site, token);
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(`${ADMIN_PATH}/login`);
      if (e.status === 422) return { error: Object.values(e.fields)[0] };
      if (e.status < 500) return { error: e.message };
    }
    console.error("category change failed", e);
    return { error: "Layanan sedang bermasalah. Coba lagi sebentar." };
  }
  updateTag(tags.brand(site));
  updateTag(tags.list(site));
  return { ok: true };
}

export async function addCategoryAction(_prev: CategoryState, form: FormData): Promise<CategoryState> {
  return changeCategories((site, token) => adminApi.addCategory(site, token, str(form.get("name"))));
}

export async function renameCategoryAction(category: string, _prev: CategoryState, form: FormData): Promise<CategoryState> {
  return changeCategories((site, token) => adminApi.changeCategory(site, token, category, { name: str(form.get("name")) }));
}

export async function moveCategoryAction(category: string, move: "up" | "down"): Promise<CategoryState> {
  return changeCategories((site, token) => adminApi.changeCategory(site, token, category, { move }));
}

export async function deleteCategoryAction(category: string): Promise<CategoryState> {
  return changeCategories((site, token) => adminApi.deleteCategory(site, token, category));
}

// ---------------------------------------------------------------- media

export async function deleteMediaAction(form: FormData): Promise<void> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  const id = str(form.get("id"));
  if (!id) redirect(`${ADMIN_PATH}/media`);
  try {
    await adminApi.deleteMedia(site, token, id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect(`${ADMIN_PATH}/login`);
    if (!(e instanceof ApiError && e.status === 404)) throw e;
  }
  redirect(`${ADMIN_PATH}/media?notice=deleted`);
}

// ---------------------------------------------------------------- users

const ROLES = ["BRAND_ADMIN", "EDITOR", "AUTHOR"];

function mapUserError(e: unknown, values: Record<string, string>): FormState {
  if (e instanceof ApiError) {
    if (e.status === 401) redirect(`${ADMIN_PATH}/login`);
    if (e.status === 403) return { values, error: "Anda tidak punya izin untuk tindakan ini." };
    if (e.status === 409) return { values, error: "Portal harus punya sedikitnya satu admin aktif." };
    if (e.status === 422) return { values, fields: e.fields, error: "Periksa kembali isian yang ditandai." };
    if (e.status === 429) return { values, error: "Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi." };
  }
  console.error("user action failed", e);
  return { values, error: "Layanan sedang bermasalah. Coba lagi sebentar." };
}

export async function createUserAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  const values = { email: str(form.get("email")), name: str(form.get("name")), role: str(form.get("role")) };
  if (!ROLES.includes(values.role)) return { values, fields: { role: "Pilih peran." }, error: "Periksa kembali isian yang ditandai." };
  try {
    await adminApi.createUser(site, token, { ...values, password: str(form.get("password")) });
  } catch (e) {
    return mapUserError(e, values);
  }
  redirect(`${ADMIN_PATH}/users?notice=created`);
}

export async function updateUserAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  const id = str(form.get("id"));
  const values = { name: str(form.get("name")), role: str(form.get("role")) };
  const patch: Record<string, unknown> = { name: values.name };
  if (values.role) {
    if (!ROLES.includes(values.role)) return { values, fields: { role: "Peran tidak dikenal." }, error: "Periksa kembali isian yang ditandai." };
    patch.role = values.role;
  }
  try {
    await adminApi.updateUser(site, token, id, patch);
  } catch (e) {
    return mapUserError(e, values);
  }
  redirect(`${ADMIN_PATH}/users?notice=updated`);
}

export async function setUserActiveAction(form: FormData): Promise<void> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  try {
    await adminApi.updateUser(site, token, str(form.get("id")), { active: str(form.get("active")) === "true" });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect(`${ADMIN_PATH}/login`);
    if (e instanceof ApiError && e.status === 409) redirect(`${ADMIN_PATH}/users?notice=last-admin`);
    if (e instanceof ApiError && (e.status === 403 || e.status === 404)) redirect(`${ADMIN_PATH}/users?notice=denied`);
    throw e;
  }
  redirect(`${ADMIN_PATH}/users?notice=updated`);
}

export async function resetUserPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  try {
    await adminApi.updateUser(site, token, str(form.get("id")), { password: str(form.get("password")) });
  } catch (e) {
    return mapUserError(e, {});
  }
  redirect(`${ADMIN_PATH}/users?notice=password`);
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const site = await currentSite();
  const { token } = await requireSession(site);
  const next = str(form.get("newPassword"));
  if (next !== str(form.get("confirmPassword"))) {
    return { fields: { confirmPassword: "Konfirmasi tidak sama dengan kata sandi baru." }, error: "Periksa kembali isian yang ditandai." };
  }
  try {
    await adminApi.changePassword(site, token, { currentPassword: str(form.get("currentPassword")), newPassword: next });
  } catch (e) {
    return mapUserError(e, {});
  }
  return { ok: "Kata sandi diganti. Sesi di perangkat lain telah keluar." };
}
