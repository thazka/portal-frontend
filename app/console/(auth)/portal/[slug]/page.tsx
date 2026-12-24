import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DomainBadge } from "@/components/console/DomainBadge";
import { addCategoryAction, deleteCategoryAction, moveCategoryAction, renameCategoryAction } from "@/app/console/(auth)/portal/actions";
import { AddDomainForm, DomainActions, ProfileForm, StatusButton } from "@/components/console/SiteForms";
import { CategoryManager } from "@/components/ui/CategoryManager";
import { linkClass } from "@/components/ui/styles";
import { Badge, Notice, PageHeader, Panel } from "@/components/ui/ui";
import { ApiError } from "@/lib/admin/api";
import { requireConsole } from "@/lib/console/session";
import { sitesApi } from "@/lib/console/sites";

export const metadata: Metadata = { title: "Kelola portal · Konsol" };

export default async function SitePage({ params, searchParams }: PageProps<"/console/portal/[slug]">) {
  const { token } = await requireConsole();
  const { slug } = await params;
  const site = await sitesApi.get(token, slug).catch((e) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });
  const active = site.status === "ACTIVE";
  const fresh = (await searchParams).cek === "1";
  const status = active && site.domains.length > 0 ? await sitesApi.status(token, site.domains.map((d) => d.host), fresh ? "fresh" : undefined) : {};

  return (
    <main>
      <Link href="/portal" className={`${linkClass} text-sm`}>← Portal & domain</Link>
      <div className="mt-3">
        <PageHeader title={site.name} description={`Slug: ${site.slug}`} actions={<StatusButton site={site} />} />
      </div>
      {!active && <Notice tone="warning" className="mb-4">Portal ini nonaktif: situsnya tidak bisa dibuka.</Notice>}

      <div className="grid gap-4 xl:grid-cols-2">
        <ProfileForm site={site} />

        <Panel title="Domain" description="Arahkan DNS ke server, SSL dibuat otomatis." className="flex h-full flex-col [&>div]:flex [&>div]:flex-1 [&>div]:flex-col">
          <ul className="divide-y divide-slate-100">
            {site.domains.map((d) => (
              <li key={d.host} className="flex flex-wrap items-center gap-2 py-2 first:pt-0">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    <span className="break-all">{d.host}</span>
                    {d.primary && <Badge tone="info">Utama</Badge>}
                  </p>
                  {active && <p className="mt-1"><DomainBadge status={status[d.host]} /></p>}
                </div>
                {!d.primary && <DomainActions slug={site.slug} host={d.host} />}
              </li>
            ))}
          </ul>
          {active && <Link href={`/portal/${site.slug}?cek=1`} scroll={false} prefetch={false} className={`${linkClass} self-start text-sm`}>Cek ulang SSL</Link>}
          <AddDomainForm slug={site.slug} />
        </Panel>

        <Panel title="Kategori" description="Urutan di sini jadi urutan menu situs. Kategori yang masih dipakai artikel tidak bisa dihapus." className="xl:col-span-2">
          <CategoryManager
            categories={site.categories}
            actions={{
              add: addCategoryAction.bind(null, site.slug),
              rename: renameCategoryAction.bind(null, site.slug),
              move: moveCategoryAction.bind(null, site.slug),
              remove: deleteCategoryAction.bind(null, site.slug),
            }}
          />
        </Panel>
      </div>
    </main>
  );
}
