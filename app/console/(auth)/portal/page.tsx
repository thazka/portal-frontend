import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PortalFilter } from "@/components/console/PortalFilter";
import { NewSiteButton } from "@/components/console/SiteForms";
import { Icon } from "@/components/ui/icons";
import { buttonClass, cardClass, fieldClass, type Tone } from "@/components/ui/styles";
import { PageHeader, Pager } from "@/components/ui/ui";
import { requireConsole } from "@/lib/console/session";
import { DOMAIN_STATE, NEEDS_ATTENTION, sitesApi, type DomainState, type DomainStatus, type Site } from "@/lib/console/sites";
import { siteOrigin } from "@/lib/seo";
import { THEME_CATALOG, type ThemeId } from "@/themes/catalog";

export const metadata: Metadata = { title: "Portal & domain · Konsol" };

const PER_PAGE = 10;
const action = `${buttonClass("ghost", "sm")} size-9 px-0! text-slate-500 hover:text-slate-900`;

const TABS = [
  ["", "Semua"],
  ["aktif", "Aktif"],
  ["nonaktif", "Nonaktif"],
  ["masalah", "Bermasalah"],
] as const;

const DOT: Record<Tone, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-indigo-500",
  neutral: "bg-slate-300",
};

// Worst first: a portal shows the state of its most troubled domain.
const SEVERITY: DomainState[] = ["invalid", "no_dns", "unreachable", "expiring", "ok", "local"];

function worst(site: Site, status: Record<string, DomainStatus>): DomainStatus | undefined {
  return site.domains
    .flatMap((d) => (status[d.host] ? [status[d.host]] : []))
    .sort((a, b) => SEVERITY.indexOf(a.state) - SEVERITY.indexOf(b.state))[0];
}

function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-slate-700">
      <span aria-hidden="true" className={`size-2 rounded-full ${DOT[tone]}`} />
      {children}
    </span>
  );
}

export default async function SitesPage({ searchParams }: PageProps<"/console/portal">) {
  const { token } = await requireConsole();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const tab = TABS.find(([id]) => id === params.tab)?.[0] ?? "";

  // What the monitor already knows is enough to count and filter; it never makes the page wait.
  const [sites, known] = await Promise.all([sitesApi.list(token), sitesApi.status(token, [], "cached")]);
  const q = query.toLowerCase();
  const matching = sites.filter((s) => !q || `${s.name} ${s.domains.map((d) => d.host).join(" ")}`.toLowerCase().includes(q));
  const inTab = (s: Site, id: (typeof TABS)[number][0]) =>
    id === "aktif" ? s.status === "ACTIVE"
    : id === "nonaktif" ? s.status !== "ACTIVE"
    : id === "masalah" ? s.domains.some((d) => known[d.host] && NEEDS_ATTENTION.has(known[d.host].state))
    : true;
  const found = matching.filter((s) => inTab(s, tab));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.hal) || 1));
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Only what is on screen is checked, however many portals there are.
  const hosts = shown.flatMap((s) => (s.status === "ACTIVE" ? s.domains.map((d) => d.host) : [])).slice(0, 50);
  const status = hosts.length > 0 ? await sitesApi.status(token, hosts) : {};

  const hrefFor = (to: number, toTab: string = tab) => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (toTab) next.set("tab", toTab);
    if (to > 1) next.set("hal", String(to));
    return `/portal${next.size ? `?${next}` : ""}`;
  };

  return (
    <main>
      <PageHeader title="Portal & domain" description="Situs di jaringan ini, domainnya, dan kondisi SSL-nya." actions={<NewSiteButton />} />

      {/* No overflow-hidden here: it would cut the filter's list off when the table is short. */}
      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-3">
          <form role="search" className="relative w-full sm:w-72">
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-slate-400">
              <Icon name="search" />
            </span>
            {tab && <input type="hidden" name="tab" value={tab} />}
            <input type="search" name="q" defaultValue={query} placeholder="Cari portal atau domain" aria-label="Cari portal" className={`${fieldClass} mt-0! h-10 pl-9`} />
          </form>
          <PortalFilter
            value={tab || "semua"}
            options={TABS.map(([id, label]) => [id || "semua", `${label} (${matching.filter((s) => inTab(s, id)).length})`] as const)}
            hrefs={Object.fromEntries(TABS.map(([id]) => [id || "semua", hrefFor(1, id)]))}
          />
        </div>

        {shown.length === 0 ? (
          <p role="status" className="px-5 py-14 text-center text-sm text-slate-600">
            {query ? `Tidak ada yang cocok dengan "${query}".` : tab === "masalah" ? "Semua domain baik-baik saja." : "Belum ada portal di sini."}
          </p>
        ) : (
          // `relative` keeps the screen reader labels inside the scroller, so they cannot widen the page.
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Portal</th>
                  <th scope="col" className="px-5 py-3 font-medium">Tema</th>
                  <th scope="col" className="px-5 py-3 font-medium">SSL</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((s) => {
                  const active = s.status === "ACTIVE";
                  const [primary, ...others] = s.domains;
                  const theme = THEME_CATALOG[s.theme as ThemeId];
                  const ssl = active ? worst(s, status) : undefined;
                  return (
                    <tr key={s.slug} className="transition-colors hover:bg-slate-50/70">
                      <th scope="row" className="px-5 py-3.5 font-normal">
                        <Link href={`/portal/${s.slug}`} className="rounded font-medium text-slate-900 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600">
                          {s.name}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-2 text-slate-500">
                          {primary ? primary.host : <span className="text-amber-800">Belum punya domain</span>}
                          {others.length > 0 && (
                            <span title={others.map((d) => d.host).join(", ")} className="rounded bg-slate-100 px-1.5 text-xs text-slate-600">
                              +{others.length}
                              <span className="sr-only"> domain lain</span>
                            </span>
                          )}
                        </p>
                      </th>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-3 whitespace-nowrap text-slate-700">
                          {theme && <Image src={theme.preview} alt="" sizes="64px" className="w-14 rounded border border-slate-200" />}
                          {theme?.label ?? s.theme}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {ssl ? <Dot tone={DOMAIN_STATE[ssl.state].tone}>{DOMAIN_STATE[ssl.state].label}</Dot> : <span className="text-slate-400">–</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <Dot tone={active ? "success" : "neutral"}>{active ? "Aktif" : "Nonaktif"}</Dot>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          {active && primary && (
                            <a href={siteOrigin({ primaryHost: primary.host })} target="_blank" rel="noopener noreferrer" aria-label={`Buka situs ${s.name} (tab baru)`} title="Buka situs" className={action}>
                              <Icon name="external" />
                            </a>
                          )}
                          <Link href={`/portal/${s.slug}`} aria-label={`Kelola ${s.name}`} title="Kelola" className={action}>
                            <Icon name="settings" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Pager page={page} pages={pages} hrefFor={(to) => hrefFor(to)} />
    </main>
  );
}
