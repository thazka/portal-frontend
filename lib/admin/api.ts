import type { AdminArticle, AdminArticlePage, AdminUser, MediaItem, MediaPage, Member } from "@/types/admin.types";

export const API_URL = process.env.API_URL ?? "http://localhost:8080";

/** An error answer from the API, kept structured so forms can show per-field messages. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

interface Options {
  token?: string;
  body?: unknown;
  /** Client address forwarded for login rate limiting. */
  clientIp?: string;
}

/** Talks to the API from the server. Never cached: admin data must always be live. */
export async function api<T>(method: string, path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.clientIp) headers["X-Forwarded-For"] = opts.clientIp;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    cache: "no-store",
  });

  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => null)) as
    | { error?: { code?: string; message?: string; fields?: Record<string, string> } }
    | null;
  if (!res.ok) {
    const e = data?.error;
    throw new ApiError(res.status, e?.code ?? "error", e?.message ?? `API ${res.status}`, e?.fields);
  }
  return data as T;
}

const base = (site: string) => `/v1/brands/${encodeURIComponent(site)}`;

export const adminApi = {
  login: (site: string, email: string, password: string, clientIp?: string) =>
    api<{ token: string; expiresAt: string; user: AdminUser }>("POST", `${base(site)}/auth/login`, {
      body: { email, password },
      clientIp,
    }),
  me: (site: string, token: string) => api<AdminUser>("GET", `${base(site)}/auth/me`, { token }),
  logout: (site: string, token: string) => api<void>("POST", `${base(site)}/auth/logout`, { token }),

  list: (site: string, token: string, query: URLSearchParams) =>
    api<AdminArticlePage>("GET", `${base(site)}/admin/articles?${query}`, { token }),
  get: (site: string, token: string, id: string) =>
    api<AdminArticle>("GET", `${base(site)}/admin/articles/${encodeURIComponent(id)}`, { token }),
  create: (site: string, token: string, body: unknown) =>
    api<AdminArticle>("POST", `${base(site)}/admin/articles`, { token, body }),
  update: (site: string, token: string, id: string, body: unknown) =>
    api<AdminArticle>("PUT", `${base(site)}/admin/articles/${encodeURIComponent(id)}`, { token, body }),
  review: (site: string, token: string, id: string, body: unknown) =>
    api<AdminArticle>("POST", `${base(site)}/admin/articles/${encodeURIComponent(id)}/review`, { token, body }),
  remove: (site: string, token: string, id: string) =>
    api<AdminArticle>("DELETE", `${base(site)}/admin/articles/${encodeURIComponent(id)}`, { token }),

  listMedia: (site: string, token: string, page = 1, limit = 24) =>
    api<MediaPage>("GET", `${base(site)}/admin/media?page=${page}&limit=${limit}`, { token }),
  deleteMedia: (site: string, token: string, id: string) =>
    api<void>("DELETE", `${base(site)}/admin/media/${encodeURIComponent(id)}`, { token }),

  listCategories: (site: string, token: string) =>
    api<{ items: { slug: string; name: string; articles: number }[] }>("GET", `${base(site)}/admin/categories`, { token }),
  addCategory: (site: string, token: string, name: string) =>
    api<void>("POST", `${base(site)}/admin/categories`, { token, body: { name } }),
  changeCategory: (site: string, token: string, category: string, body: { name: string } | { move: "up" | "down" }) =>
    api<void>("PATCH", `${base(site)}/admin/categories/${encodeURIComponent(category)}`, { token, body }),
  deleteCategory: (site: string, token: string, category: string) =>
    api<void>("DELETE", `${base(site)}/admin/categories/${encodeURIComponent(category)}`, { token }),

  listUsers: (site: string, token: string) =>
    api<{ items: Member[] }>("GET", `${base(site)}/admin/users`, { token }),
  createUser: (site: string, token: string, body: unknown) =>
    api<Member>("POST", `${base(site)}/admin/users`, { token, body }),
  updateUser: (site: string, token: string, id: string, body: unknown) =>
    api<Member>("PATCH", `${base(site)}/admin/users/${encodeURIComponent(id)}`, { token, body }),
  changePassword: (site: string, token: string, body: unknown) =>
    api<void>("POST", `${base(site)}/auth/password`, { token, body }),
};

/** Sends a multipart upload to the API. Kept apart from `api` because the body is a stream, not JSON. */
export async function uploadMedia(site: string, token: string, file: File): Promise<MediaItem> {
  const form = new FormData();
  form.set("file", file, file.name);
  const res = await fetch(`${API_URL}${base(site)}/admin/media`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    body: form,
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | MediaItem | null;
  if (!res.ok) {
    const e = (data as { error?: { code?: string; message?: string } } | null)?.error;
    throw new ApiError(res.status, e?.code ?? "error", e?.message ?? `API ${res.status}`);
  }
  return data as MediaItem;
}
