import type { Metadata } from "next";
import Link from "next/link";
import { DomainBadge } from "@/components/console/DomainBadge";
import { NewSiteButton } from "@/components/console/SiteForms";
import { buttonClass, cardClass, fieldClass, linkClass } from "@/components/ui/styles";
import { Badge, EmptyState, PageHeader, Pager } from "@/components/ui/ui";
import { requireConsole } from "@/lib/console/session";
import { THEME_CATALOG, type ThemeId } from "@/themes/catalog";
import { NEEDS_ATTENTION, sitesApi } from "@/lib/console/sites";

export const metadata: Metadata = { title: "Portal & domain · Konsol" };

const PER_PAGE = 10;

export default async function SitesPage({ searchParams }: PageProps<"/console/portal">) {
  const { token } = await requireConsole();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const troubledOnly = params.masalah === "1";

  const [sites, known] = await Promise.all([sitesApi.list(token), troubledOnly ? sitesApi.status(token, [], "cached") : null]);
  const q = query.toLowerCase();
  const found = sites.filter(
    (s) =>
      (!q || `${s.name} ${s.domains.map((d) => d.host).join(" ")}`.toLowerCase().includes(q)) &&
      (!known || s.domains.some((d) => known[d.host] && NEEDS_ATTENTION.has(known[d.host].state))),
  );
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.hal) || 1));
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Only what is on screen is checked, however many portals there are.
  const hosts = shown.flatMap((s) => (s.status === "ACTIVE" ? s.domains.map((d) => d.host) : [])).slice(0, 50);
  const status = hosts.length > 0 ? await sitesApi.status(token, hosts) : {};

  const hrefFor = (to: number) => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (troubledOnly) next.set("masalah", "1");
    if (to > 1) next.set("hal", String(to));
    return `/portal${next.size ? `?${next}` : ""}`;
  };

  return (
    <main>
      <PageHeader
        title="Portal & domain"
        description={`${sites.length} portal di jaringan ini.`}
        actions={<NewSiteButton />}
      />

      <form role="search" className="mb-4 flex flex-wrap items-center gap-3">
        <input type="search" name="q" defaultValue={query} placeholder="Cari nama atau domain" aria-label="Cari portal" className={`${fieldClass} mt-0 max-w-xs`} />
        <button type="submit" className={buttonClass("secondary")}>Cari</button>
        {(query || troubledOnly) && <Link href="/portal" className={`${linkClass} text-sm`}>Tampilkan semua</Link>}
      </form>

      {shown.length === 0 ? (
        <EmptyState title={troubledOnly ? "Tidak ada domain bermasalah" : "Tidak ada portal yang cocok"} />
      ) : (
        <ul className={`${cardClass} divide-y divide-slate-100`}>
          {shown.map((s) => (
            <li key={s.slug} className="flex flex-wrap items-start gap-x-6 gap-y-3 px-5 py-4">
              <div className="w-56 min-w-0">
                <h2 className="truncate text-sm font-semibold">{s.name}</h2>
                <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <Badge tone={s.status === "ACTIVE" ? "success" : "neutral"}>{s.status === "ACTIVE" ? "Aktif" : "Nonaktif"}</Badge>
                  {THEME_CATALOG[s.theme as ThemeId]?.label ?? s.theme}
                </p>
              </div>
              <ul className="min-w-64 flex-1 space-y-2">
                {s.domains.length === 0 && <li className="text-sm text-amber-800">Belum punya domain</li>}
                {s.domains.map((d) => (
                  <li key={d.host} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="break-all">{d.host}</span>
                    {d.primary && <Badge tone="info">Utama</Badge>}
                    {s.status === "ACTIVE" && <DomainBadge status={status[d.host]} />}
                  </li>
                ))}
              </ul>
              <Link href={`/portal/${s.slug}`} className={buttonClass("secondary", "sm")}>
                Kelola<span className="sr-only"> {s.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pages={pages} hrefFor={hrefFor} />
    </main>
  );
}
