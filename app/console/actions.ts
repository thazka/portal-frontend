"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/admin/api";
import { refreshPublic } from "@/lib/admin/revalidate";
import { scheduleProblem } from "@/lib/console/schedule";
import { consoleApi, type Variant } from "@/lib/console/api";
import { rewriteProblem, type RewritePayload } from "@/lib/console/rewrite";
import { CONSOLE_COOKIE, assertConsoleHost, consoleCookieOptions, requireConsole } from "@/lib/console/session";

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

export interface LoginState {
  error?: string;
  email?: string;
}

async function clientIp(): Promise<string | undefined> {
  const xff = (await headers()).get("x-forwarded-for");
  return xff?.split(",").pop()?.trim() || undefined;
}

export async function consoleLoginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  await assertConsoleHost();
  const email = str(form.get("email")).trim();
  const password = str(form.get("password"));
  if (!email || !password) return { error: "Isi email dan kata sandi.", email };

  let session;
  try {
    session = await consoleApi.login(email, password, await clientIp());
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 429) return { error: "Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi.", email };
      if (e.status === 401) return { error: "Email atau kata sandi salah.", email };
    }
    console.error("console login failed", e);
    return { error: "Layanan sedang bermasalah. Coba lagi sebentar.", email };
  }
  (await cookies()).set(CONSOLE_COOKIE, session.token, consoleCookieOptions(new Date(session.expiresAt)));
  redirect("/");
}

export async function consoleLogoutAction(): Promise<void> {
  await assertConsoleHost();
  const jar = await cookies();
  const token = jar.get(CONSOLE_COOKIE)?.value;
  if (token) await consoleApi.logout(token).catch((e) => console.error("console logout failed", e));
  jar.set(CONSOLE_COOKIE, "", consoleCookieOptions());
  redirect("/login");
}

// ---------------------------------------------------------------- rewrite

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseDoc(raw: string): Record<string, unknown> | null {
  try {
    const data: unknown = JSON.parse(raw);
    return data && typeof data === "object" && !Array.isArray(data) && (data as { type?: unknown }).type === "doc"
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Writes one brand's version again (the editor did not like it). */
export async function regenerateAction(
  source: Omit<RewritePayload, "brands">,
  brand: string,
): Promise<{ variant?: Variant; categories?: { slug: string; name: string }[]; error?: string }> {
  const { token } = await requireConsole();
  // Arguments of a server action come from the browser: check their shape, not just their TypeScript type.
  const optional = [source?.note];
  if (
    typeof brand !== "string" || !SLUG.test(brand) || typeof source?.title !== "string" ||
    optional.some((v) => v !== undefined && typeof v !== "string") || !parseDoc(JSON.stringify(source.body) ?? "")
  ) {
    return { error: "Permintaan tidak valid." };
  }
  try {
    const res = await consoleApi.rewrite(token, {
      title: source.title,
      body: source.body,
      brands: [brand],
      note: source.note || undefined,
    });
    if (res.variants[0]) return { variant: res.variants[0], categories: await consoleApi.categories(token, brand).catch(() => []) };
    return { error: res.failures[0]?.message ?? "Gagal menulis ulang." };
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/login");
    return { error: rewriteProblem(e).error };
  }
}

/** Compares the versions written so far with each other; null when the check could not run. */
export async function similarityAction(variants: { brand: string; body: unknown }[]): Promise<Record<string, string[]> | null> {
  const { token } = await requireConsole();
  if (
    !Array.isArray(variants) || variants.length > 6 ||
    variants.some((v) => typeof v?.brand !== "string" || !SLUG.test(v.brand) || !parseDoc(JSON.stringify(v.body) ?? ""))
  ) {
    return null;
  }
  try {
    return await consoleApi.similarity(token, variants);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/login");
    console.error("similarity check failed", e);
    return null;
  }
}

// ---------------------------------------------------------------- publish

export interface PublishItem {
  brand: string;
  title: string;
  excerpt: string;
  keywords: string[];
  sourceName: string;
  sourceUrl: string;
  coverCredit: string;
  body: Record<string, unknown>;
  categorySlug: string;
  authorName: string;
  /** A cover from some brand's own library, or empty for "the first image of the story". */
  coverImageUrl?: string;
  /** Show it in the "picks" sections of the home page. */
  featured?: boolean;
  /** Put it in the lead spot of the home page. */
  headline?: boolean;
  /** When it goes live (ISO, UTC). Without it a published story goes live at once. */
  publishedAt?: string;
}

export interface PublishResult {
  brand: string;
  ok: boolean;
  id?: string;
  status?: string;
  /** Set when the story was scheduled. */
  publishedAt?: string;
  message?: string;
}

export interface PublishState {
  error?: string;
  results?: PublishResult[];
}

const OWN_MEDIA = /^\/media\/([a-z0-9]+(?:-[a-z0-9]+)*)\/[a-f0-9]{32}\.(?:jpg|png|gif|webp)$/;

/** Every image source in a document, in reading order. */
function imageSources(node: unknown, out: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((n) => imageSources(n, out));
  else if (node && typeof node === "object") {
    const n = node as { type?: unknown; attrs?: { src?: unknown }; content?: unknown };
    if (n.type === "image" && typeof n.attrs?.src === "string") out.push(n.attrs.src);
    imageSources(n.content, out);
  }
  return out;
}

async function publishOne(token: string, item: PublishItem, status: "DRAFT" | "PUBLISHED"): Promise<PublishResult> {
  try {
    // 1. Pull the images this story uses (and the chosen cover) into this brand's own library.
    let body: Record<string, unknown> = item.body;
    let chosenCover = item.coverImageUrl ?? "";
    const origins = new Set(imageSources(body).map((s) => OWN_MEDIA.exec(s)?.[1]));
    origins.add(OWN_MEDIA.exec(chosenCover)?.[1]);
    for (const from of origins) {
      if (!from || from === item.brand) continue;
      const ownsCover = OWN_MEDIA.exec(chosenCover)?.[1] === from;
      const copied = await consoleApi.importMedia(token, item.brand, {
        fromSlug: from,
        body,
        coverImageUrl: ownsCover ? chosenCover : undefined,
      });
      body = copied.body as unknown as Record<string, unknown>;
      if (ownsCover) chosenCover = copied.coverImageUrl;
    }
    const cover = chosenCover || (imageSources(body).find((s) => OWN_MEDIA.exec(s)?.[1] === item.brand) ?? "");

    // 2. Save the article. Two stories with the same headline in one brand get -2, -3 ... after the slug.
    const payload = {
      title: item.title,
      excerpt: item.excerpt,
      keywords: item.keywords,
      sourceName: item.sourceName,
      sourceUrl: item.sourceUrl,
      coverCredit: item.coverCredit,
      body,
      categorySlug: item.categorySlug,
      authorName: item.authorName,
      coverImageUrl: cover,
      featured: item.featured === true,
      headline: item.headline === true,
      status,
      publishedAt: item.publishedAt,
    };
    let saved;
    for (let attempt = 1; ; attempt++) {
      try {
        saved = await consoleApi.createArticle(token, item.brand, attempt === 1 ? payload : { ...payload, slug: `${slugify(item.title)}-${attempt}` });
        break;
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 409 && attempt < 5)) throw e;
      }
    }
    if (status === "PUBLISHED") refreshPublic(item.brand, [saved.slug], [saved.categorySlug]);
    return { brand: item.brand, ok: true, id: saved.id, status, publishedAt: item.publishedAt };
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect("/login");
      const first = Object.values(e.fields ?? {})[0];
      return { brand: item.brand, ok: false, message: first ?? e.message };
    }
    console.error("publish failed", item.brand, e);
    return { brand: item.brand, ok: false, message: "Gagal menyimpan. Coba lagi sebentar." };
  }
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export async function publishAction(_prev: PublishState, form: FormData): Promise<PublishState> {
  const { token } = await requireConsole();
  let items: PublishItem[];
  try {
    items = JSON.parse(str(form.get("items")));
    if (!Array.isArray(items) || items.length === 0 || items.length > 6) throw new Error("items");
    if (new Set(items.map((i) => i?.brand)).size !== items.length) throw new Error("duplicate brand");
    for (const i of items) {
      const texts = [i?.brand, i?.title, i?.excerpt, i?.categorySlug, i?.authorName, i?.sourceName, i?.sourceUrl, i?.coverCredit];
      if (!Array.isArray(i.keywords) || i.keywords.some((k) => typeof k !== "string")) throw new Error("keywords");
      if (texts.some((v) => typeof v !== "string") || !parseDoc(JSON.stringify(i.body) ?? "")) throw new Error("item");
      if (i.coverImageUrl !== undefined && i.coverImageUrl !== "" && !OWN_MEDIA.test(i.coverImageUrl)) throw new Error("cover");
    }
  } catch {
    return { error: "Data tidak valid. Muat ulang halaman lalu coba lagi." };
  }
  const status = str(form.get("status")) === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  // All times are checked before anything is stored: a schedule that has passed must not publish at once.
  for (const item of items) {
    if (item.publishedAt === undefined) continue;
    const problem = status === "PUBLISHED" ? scheduleProblem(item.publishedAt, Date.now()) : "Draf tidak bisa dijadwalkan.";
    if (problem) return { error: problem };
  }

  // Only brands the platform really has: the slug comes from the browser.
  let known: Set<string>;
  try {
    known = new Set((await consoleApi.brands(token)).map((b) => b.slug));
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect("/login");
    return { error: "Gagal memuat daftar portal. Coba lagi sebentar." };
  }
  const results: PublishResult[] = [];
  for (const item of items) {
    if (!known.has(item.brand)) {
      results.push({ brand: item.brand, ok: false, message: "Portal tidak dikenal." });
      continue;
    }
    results.push(await publishOne(token, item, status));
  }
  return { results };
}

/** Copies a story's picture into a brand's library, so it can be used as the cover. */
export async function materialCoverAction(brand: string, id: string): Promise<{ url?: string; error?: string }> {
  const { token } = await requireConsole();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(brand)) return { error: "Portal tidak dikenal." };
  try {
    const file = await consoleApi.materialImage(token, id);
    return { url: (await consoleApi.uploadMedia(brand, token, file)).url };
  } catch (error) {
    console.error("copy material image failed", error);
    return { error: error instanceof ApiError && error.status === 429 ? error.message : "Foto tidak bisa diambil dari situs sumber." };
  }
}
