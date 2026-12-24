import { api } from "@/lib/admin/api";
import type { Tone } from "@/components/ui/styles";

export interface Domain {
  host: string;
  primary: boolean;
}

export interface SiteCategory {
  slug: string;
  name: string;
  articles: number;
}

export interface Site {
  slug: string;
  name: string;
  tagline: string;
  theme: string;
  status: "ACTIVE" | "SUSPENDED";
  /** Primary first. */
  domains: Domain[];
  /** Only filled for one site. */
  categories: SiteCategory[];
}

export type DomainState = "ok" | "expiring" | "invalid" | "no_dns" | "unreachable" | "local";

export interface DomainStatus {
  state: DomainState;
  expiresAt?: string;
  checkedAt: string;
}

export const DOMAIN_STATE: Record<DomainState, { label: string; tone: Tone }> = {
  ok: { label: "SSL aktif", tone: "success" },
  expiring: { label: "SSL segera habis", tone: "warning" },
  invalid: { label: "Sertifikat bermasalah", tone: "danger" },
  no_dns: { label: "DNS belum diarahkan", tone: "danger" },
  unreachable: { label: "Tidak bisa dihubungi", tone: "danger" },
  local: { label: "Lokal, tidak dicek", tone: "neutral" },
};

export const NEEDS_ATTENTION: ReadonlySet<DomainState> = new Set<DomainState>(["expiring", "invalid", "no_dns", "unreachable"]);

const sitePath = (slug: string) => `/v1/platform/sites/${encodeURIComponent(slug)}`;
const domainPath = (slug: string, host: string) => `${sitePath(slug)}/domains/${encodeURIComponent(host)}`;
const categoryPath = (slug: string, category: string) => `${sitePath(slug)}/categories/${encodeURIComponent(category)}`;

export const sitesApi = {
  list: async (token: string) => (await api<{ items: Site[] }>("GET", "/v1/platform/sites", { token })).items,
  get: (token: string, slug: string) => api<Site>("GET", sitePath(slug), { token }),
  create: (token: string, body: unknown) => api<{ password: string }>("POST", "/v1/platform/sites", { token, body }),
  update: (token: string, slug: string, body: unknown) => api<void>("PATCH", sitePath(slug), { token, body }),

  addDomain: (token: string, slug: string, host: string) => api<void>("POST", `${sitePath(slug)}/domains`, { token, body: { host } }),
  makePrimary: (token: string, slug: string, host: string) => api<void>("PUT", `${domainPath(slug, host)}/primary`, { token }),
  removeDomain: (token: string, slug: string, host: string) => api<void>("DELETE", domainPath(slug, host), { token }),

  addCategory: (token: string, slug: string, name: string) => api<void>("POST", `${sitePath(slug)}/categories`, { token, body: { name } }),
  changeCategory: (token: string, slug: string, category: string, body: { name: string } | { move: "up" | "down" }) =>
    api<void>("PATCH", categoryPath(slug, category), { token, body }),
  deleteCategory: (token: string, slug: string, category: string) => api<void>("DELETE", categoryPath(slug, category), { token }),

  /** No hosts means every served domain. "cached" answers at once with what is known. */
  status: async (token: string, hosts: string[], mode?: "cached" | "fresh") => {
    const query = new URLSearchParams(hosts.map((h) => ["host", h]));
    if (mode) query.set("mode", mode);
    return (await api<{ items: Record<string, DomainStatus> }>("GET", `/v1/platform/domain-status?${query}`, { token })).items;
  },
};
