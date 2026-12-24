"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/admin/api";
import { tags } from "@/lib/api";
import { consoleHost } from "@/lib/console/host";
import { requireConsole } from "@/lib/console/session";
import { sitesApi } from "@/lib/console/sites";
import { normalizeHost } from "@/lib/tenant";

export interface SiteState {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
  /** The new admin's password, shown once. */
  created?: { slug: string; email: string; password: string };
}

const str = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" ? v.trim() : "";
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONSOLE_TAKEN = "Alamat ini dipakai konsol, pilih domain lain.";

/** Runs one change and turns the API's refusal into something a form can show. */
async function change(slug: string, run: (token: string) => Promise<unknown>): Promise<SiteState> {
  const { token } = await requireConsole();
  // Arguments of a server action come from the browser.
  if (typeof slug !== "string" || !SLUG.test(slug)) return { error: "Permintaan tidak valid." };
  try {
    await run(token);
  } catch (e) {
    return refusal(e);
  }
  // Name, theme and categories show on the public site.
  updateTag(tags.brand(slug));
  updateTag(tags.list(slug));
  return { ok: true };
}

function refusal(e: unknown): SiteState {
  if (e instanceof ApiError) {
    if (e.status === 401) redirect("/login");
    if (e.status === 422) return { fields: e.fields, error: Object.values(e.fields)[0] };
    if (e.status < 500) return { error: e.message };
  }
  console.error("site management failed", e);
  return { error: "Layanan sedang bermasalah. Coba lagi sebentar." };
}

export async function createSiteAction(_prev: SiteState, form: FormData): Promise<SiteState> {
  const { token } = await requireConsole();
  const host = str(form, "host").toLowerCase();
  if (normalizeHost(host) === consoleHost()) return { fields: { host: CONSOLE_TAKEN }, error: CONSOLE_TAKEN };
  const body = {
    slug: str(form, "slug"),
    name: str(form, "name"),
    tagline: str(form, "tagline"),
    theme: str(form, "theme"),
    host,
    categories: str(form, "categories").split(/[\n,]/),
    adminName: str(form, "adminName"),
    adminEmail: str(form, "adminEmail"),
  };
  try {
    const { password } = await sitesApi.create(token, body);
    return { ok: true, created: { slug: body.slug, email: body.adminEmail, password } };
  } catch (e) {
    return refusal(e);
  }
}

export async function updateSiteAction(slug: string, _prev: SiteState, form: FormData): Promise<SiteState> {
  return change(slug, (token) => sitesApi.update(token, slug, { name: str(form, "name"), tagline: str(form, "tagline"), theme: str(form, "theme") }));
}

export async function setStatusAction(slug: string, status: "ACTIVE" | "SUSPENDED"): Promise<SiteState> {
  return change(slug, (token) => sitesApi.update(token, slug, { status }));
}

export async function addDomainAction(slug: string, _prev: SiteState, form: FormData): Promise<SiteState> {
  const host = str(form, "host").toLowerCase();
  if (normalizeHost(host) === consoleHost()) return { error: CONSOLE_TAKEN };
  return change(slug, (token) => sitesApi.addDomain(token, slug, host));
}

export async function primaryDomainAction(slug: string, host: string): Promise<SiteState> {
  return change(slug, (token) => sitesApi.makePrimary(token, slug, host));
}

export async function removeDomainAction(slug: string, host: string): Promise<SiteState> {
  return change(slug, (token) => sitesApi.removeDomain(token, slug, host));
}

export async function addCategoryAction(slug: string, _prev: SiteState, form: FormData): Promise<SiteState> {
  return change(slug, (token) => sitesApi.addCategory(token, slug, str(form, "name")));
}

export async function renameCategoryAction(slug: string, category: string, _prev: SiteState, form: FormData): Promise<SiteState> {
  return change(slug, (token) => sitesApi.changeCategory(token, slug, category, { name: str(form, "name") }));
}

export async function moveCategoryAction(slug: string, category: string, move: "up" | "down"): Promise<SiteState> {
  return change(slug, (token) => sitesApi.changeCategory(token, slug, category, { move }));
}

export async function deleteCategoryAction(slug: string, category: string): Promise<SiteState> {
  return change(slug, (token) => sitesApi.deleteCategory(token, slug, category));
}
