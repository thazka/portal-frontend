import type { ArticleBodyData } from "@/types/api.types";

/** A story of the news feed, as the API sends it. */
export interface Material {
  id: string;
  title: string;
  excerpt: string;
  source: string;
  url: string;
  category: string;
  country: string;
  publishedAt: string;
  sentiment: string;
  /** The feed flagged it as a possible hoax or as holding bad words. */
  sensitive: boolean;
  /** First picture of the story, still on the publisher's server. */
  image?: string;
  /** Only sent for a single story. */
  paragraphs?: string[];
}

export interface MaterialResult {
  items: Material[];
  total: number;
  page: number;
  pages: number;
  /** Media groups with the number of stories each would give under the other filters. */
  categories: { name: string; count: number }[];
  sources: string[];
  countries: string[];
}

/** The API stops counting here. */
export const TOTAL_LIMIT = 10000;
export const PAGE_SIZE = 10;

/** The choices of each filter; the first one is the default and stays out of the address. */
export const OPTIONS = {
  hours: [["", "24 jam terakhir"], ["72", "3 hari terakhir"], ["168", "7 hari terakhir"], ["720", "30 hari terakhir"], ["rentang", "Pilih tanggal…"]],
  language: [["", "Bahasa Indonesia"], ["English", "Inggris"], ["Malay", "Melayu"], ["Arabic", "Arab"], ["Mandarin Chinese", "Mandarin"], ["semua", "Semua bahasa"]],
  tier: [["", "Tier 1"], ["2", "Tier 2"], ["3", "Tier 3"], ["semua", "Semua tier"]],
  sentiment: [["", "Semua sentimen"], ["pos", "Positif"], ["net", "Netral"], ["neg", "Negatif"]],
  safety: [["", "Semua sensitivitas"], ["aman", "Aman saja"], ["sensitif", "Perlu dicek"]],
  sort: [["", "Terbaru dulu"], ["lama", "Terlama dulu"]],
} as const;

/** Address name of every filter, which is also the name the API knows it by. */
const PARAMS = {
  q: "q", category: "kategori", source: "sumber", country: "negara",
  hours: "waktu", from: "dari", to: "sampai", language: "bahasa", tier: "tier", sentiment: "sentimen", safety: "status", sort: "urut",
} as const;

export type FilterKey = keyof typeof PARAMS;
/** What the list is narrowed to. It lives in the address, so a filtered list can be reloaded and shared. */
export type MaterialFilter = Record<FilterKey, string> & { page: number };

export const EMPTY_FILTER: MaterialFilter = {
  q: "", category: "", source: "", country: "", hours: "", from: "", to: "", language: "", tier: "", sentiment: "", safety: "", sort: "", page: 1,
};

export function parseFilter(sp: Record<string, string | string[] | undefined>): MaterialFilter {
  const filter = { ...EMPTY_FILTER };
  for (const [key, param] of Object.entries(PARAMS) as [FilterKey, string][]) {
    const raw = sp[param];
    const value = typeof raw === "string" ? raw.trim().slice(0, 100) : "";
    const known: readonly (readonly [string, string])[] | undefined = OPTIONS[key as keyof typeof OPTIONS];
    filter[key] = !known || known.some(([v]) => v === value) ? value : "";
  }
  for (const key of ["from", "to"] as const) {
    if (filter.hours !== "rentang" || !/^\d{4}-\d{2}-\d{2}$/.test(filter[key])) filter[key] = "";
  }
  const page = typeof sp.hal === "string" ? Number.parseInt(sp.hal, 10) : 1;
  filter.page = Math.max(1, page || 1);
  return filter;
}

export function filterQuery(f: MaterialFilter): string {
  const p = new URLSearchParams();
  for (const [key, param] of Object.entries(PARAMS) as [FilterKey, string][]) {
    if (f[key]) p.set(param, f[key]);
  }
  if (f.page > 1) p.set("hal", String(f.page));
  return p.toString();
}

/** The address of the list with this filter. */
export function filterHref(f: MaterialFilter): string {
  const query = filterQuery(f);
  return query ? `/bahan?${query}` : "/bahan";
}

export function materialBody(paragraphs: string[]): ArticleBodyData {
  return { type: "doc", content: paragraphs.map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })) } as ArticleBodyData;
}
