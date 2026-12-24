import type { Metadata } from "next";
import Link from "next/link";
import { config, type IconDefinition } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { faCalendarWeek, faCircleCheck, faClock, faFilePen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { CategoryChart } from "@/components/console/CategoryChart";
import { PublishChart, type ChartSeries } from "@/components/console/PublishChart";
import { SiteList } from "@/components/console/SiteList";
import { Icon } from "@/components/ui/icons";
import { buttonClass, cardClass, linkClass } from "@/components/ui/styles";
import { Badge, EmptyState, Notice, PageHeader } from "@/components/ui/ui";
import { SERIES, brandColor } from "@/lib/console/colors";
import { loadOverview, type BrandOverview } from "@/lib/console/overview";
import { requireConsole } from "@/lib/console/session";
import { NEEDS_ATTENTION, sitesApi } from "@/lib/console/sites";
import { formatDateTime } from "@/lib/format";
import { siteOrigin } from "@/lib/seo";
import { STATUS_LABEL, type ArticleStatus } from "@/types/admin.types";

// The stylesheet is imported above; without this Font Awesome also injects it at runtime.
config.autoAddCss = false;

export const metadata: Metadata = { title: "Ringkasan · Konsol" };

const STATUS_TONE: Record<ArticleStatus, "success" | "warning" | "neutral" | "info"> = {
  PUBLISHED: "success",
  REVIEW: "warning",
  APPROVED: "info",
  DRAFT: "neutral",
};

const dayLabel = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export default async function OverviewPage() {
  const { token } = await requireConsole();
  const [{ brands, days, categories, recent: latest }, domains] = await Promise.all([
    loadOverview(token),
    // Only what the monitor already knows: the dashboard never waits for a certificate check.
    sitesApi.status(token, [], "cached").catch(() => ({})),
  ]);
  const troubled = Object.values(domains).filter((d) => NEEDS_ATTENTION.has(d.state)).length;

  // One colour per brand only while there are few enough to tell apart; a larger network is one series.
  const colorFor = (index: number) => (brands.length <= SERIES.length ? brandColor(index) : SERIES[0]);

  const recent = latest.flatMap((article) => {
    const index = brands.findIndex((b) => b.slug === article.brand);
    return index < 0 ? [] : [{ article, brand: brands[index], color: colorFor(index) }];
  });

  const total = (pick: (s: BrandOverview["stats"]) => number) => sum(brands.map((b) => pick(b.stats)));
  const half = days.length / 2;
  const week = total((s) => sum(s.daily.slice(half)));
  const weekBefore = total((s) => sum(s.daily.slice(0, half)));
  const review = total((s) => s.review);
  const approved = total((s) => s.approved);
  const published = total((s) => s.published);

  const labels = days.map((day) => dayLabel.format(new Date(`${day}T00:00:00Z`)));
  const series: ChartSeries[] =
    brands.length <= SERIES.length
      ? brands.map((b, i) => ({ name: b.name, color: brandColor(i), values: b.stats.daily }))
      : [{ name: "Semua situs", color: SERIES[0], values: labels.map((_, d) => sum(brands.map((b) => b.stats.daily[d]))) }];

  return (
    <main>
      <PageHeader
        title="Ringkasan"
        description={`${brands.length} situs di jaringan ini. Tiap situs punya login admin sendiri.`}
        actions={
          brands.length > 0 && (
            <Link href="/distribute" className={buttonClass("primary")}>
              <Icon name="sparkles" />
              Tulis untuk banyak brand
            </Link>
          )
        }
      />

      {troubled > 0 && (
        <Notice tone="warning" className="mb-4">
          {troubled} domain perlu perhatian (DNS atau sertifikat SSL).{" "}
          <Link href="/portal?tab=masalah" className={linkClass}>Lihat</Link>
        </Notice>
      )}

      {brands.length === 0 ? (
        <EmptyState title="Belum ada portal" action={{ href: "/portal", label: "Tambah portal" }} />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Kpi icon={faCircleCheck} tint="bg-emerald-50 text-emerald-600" label="Artikel terbit" value={published} note="Di seluruh situs" />
            <Kpi icon={faCalendarWeek} tint="bg-indigo-50 text-indigo-600" label="Terbit 7 hari" value={week} note={weekDelta(week, weekBefore)} />
            <Kpi icon={faClock} tint="bg-amber-50 text-amber-600" label="Menunggu tinjauan" value={review} note={approved ? `${approved} siap terbit` : review ? "Perlu diperiksa editor" : "Tidak ada antrean"} />
            <Kpi icon={faFilePen} tint="bg-slate-100 text-slate-500" label="Draf" value={total((s) => s.drafts)} note="Belum diajukan" />
          </dl>

          {/* Wide screens: trend and activity on the left, the sites as a rail on the right. Narrow: sites come before the feed. */}
          <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_23rem] xl:grid-rows-[auto_auto_1fr]">
            <section aria-labelledby="chart" className={`${cardClass} p-5`}>
              <h2 id="chart" className="text-base font-semibold">Artikel terbit, {days.length} hari terakhir</h2>
              <p className="mb-4 mt-0.5 text-xs text-slate-500">Arahkan ke sebuah hari untuk melihat jumlahnya.</p>
              <PublishChart labels={labels} series={series} />
            </section>

            <SiteList
              className="xl:col-start-2 xl:row-span-3 xl:row-start-1"
              sites={brands.map((b, i) => ({
                slug: b.slug,
                name: b.name,
                host: b.primaryHost,
                origin: b.primaryHost ? siteOrigin(b) : null,
                color: colorFor(i),
                stats: { published: b.stats.published, review: b.stats.review, drafts: b.stats.drafts },
              }))}
            />

            <section aria-labelledby="categories" className={`${cardClass} p-5 xl:col-start-1`}>
              <h2 id="categories" className="text-base font-semibold">Distribusi kategori</h2>
              <p className="mb-4 mt-0.5 text-xs text-slate-500">Artikel terbit per kategori di seluruh situs.</p>
              <CategoryChart categories={categories} />
            </section>

            <section aria-labelledby="recent" className={`${cardClass} overflow-hidden xl:col-start-1`}>
              <header className="border-b border-slate-100 px-5 py-4">
                <h2 id="recent" className="text-base font-semibold">Terakhir diubah di seluruh situs</h2>
              </header>
            {recent.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-600">Belum ada artikel.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.map(({ article, brand, color }) => (
                  <li key={article.id} className="flex items-center gap-3.5 px-5 py-3 transition-colors hover:bg-slate-50">
                    {article.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- media is served as is on every host
                      <img src={article.coverImageUrl} alt="" loading="lazy" className="h-11 w-16 shrink-0 rounded-md bg-slate-100 object-cover max-sm:hidden" />
                    ) : (
                      <span className="grid h-11 w-16 shrink-0 place-items-center rounded-md bg-slate-100 text-slate-400 max-sm:hidden">
                        <Icon name="articles" className="size-5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="relative truncate text-sm font-medium">
                        {brand.primaryHost ? (
                          <a href={`${siteOrigin(brand)}/admin/articles/${article.id}`} target="_blank" rel="noopener noreferrer" className="rounded hover:text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-indigo-600">
                            {article.title}
                            <span className="sr-only"> (buka di admin, tab baru)</span>
                          </a>
                        ) : (
                          article.title
                        )}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: color }} />
                        <span className="truncate">
                          {brand.name} · <time dateTime={article.updatedAt} className="tabular-nums">{formatDateTime(article.updatedAt)}</time>
                        </span>
                      </p>
                    </div>
                    <Badge tone={STATUS_TONE[article.status]}>{STATUS_LABEL[article.status]}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
          </div>
        </>
      )}

    </main>
  );
}

function weekDelta(now: number, before: number): string {
  if (now === before) return "Sama dengan 7 hari sebelumnya";
  return `${now > before ? "▲" : "▼"} ${Math.abs(now - before)} dari 7 hari sebelumnya`;
}

function Kpi({ icon, tint, label, value, note }: { icon: IconDefinition; tint: string; label: string; value: number; note: string }) {
  return (
    <div className={`${cardClass} flex items-start gap-3.5 p-4`}>
      <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-xl text-lg max-sm:hidden ${tint}`}>
        <FontAwesomeIcon icon={icon} />
      </span>
      <div className="min-w-0">
        <dt className="text-sm text-slate-600">{label}</dt>
        <dd className="text-3xl font-semibold leading-tight tracking-tight tabular-nums">{value.toLocaleString("id-ID")}</dd>
        <dd className="text-xs text-slate-500">{note}</dd>
      </div>
    </div>
  );
}
