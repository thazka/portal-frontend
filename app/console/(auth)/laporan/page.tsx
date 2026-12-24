import type { Metadata } from "next";
import { faCalendarDays, faCircleCheck, faFileLines, faHourglassHalf } from "@fortawesome/free-solid-svg-icons";
import { Kpi } from "@/components/console/Kpi";
import { PublishChart, type ChartSeries } from "@/components/console/PublishChart";
import { RankTable } from "@/components/console/RankTable";
import { ReportFilters } from "@/components/console/ReportFilters";
import { Icon } from "@/components/ui/icons";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { EmptyState, Notice, PageHeader } from "@/components/ui/ui";
import { consoleApi } from "@/lib/console/api";
import { SERIES, brandColor } from "@/lib/console/colors";
import { today } from "@/lib/console/month";
import { periodRange, PERIODS, previousRange, rangeProblem, type Period } from "@/lib/console/period";
import { loadReport, type ReportSummary } from "@/lib/console/report";
import { requireConsole } from "@/lib/console/session";

export const metadata: Metadata = { title: "Laporan · Konsol" };

const PROBLEMS: Record<string, string> = {
  besar: "Terlalu banyak artikel untuk satu berkas. Persempit periode atau pilih satu portal.",
  gagal: "Laporan gagal dibuat. Coba lagi sebentar.",
};
const STATUSES = ["DRAFT", "REVIEW", "APPROVED", "SCHEDULED", "PUBLISHED"];
const UNIT = { day: "hari", week: "minggu", month: "bulan" };

const formats = {
  day: new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }),
  week: new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }),
  month: new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" }),
};
const longDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

type Search = { periode?: string; dari?: string; sampai?: string; portal?: string; status?: string; galat?: string };

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const stageCount = (report: ReportSummary, stage: string) => report.totals.counts[report.stages.indexOf(stage)] ?? 0;

function change(now: number, before: number): string {
  if (now === before) return "Sama dengan periode sebelumnya";
  return `${now > before ? "Naik" : "Turun"} ${Math.abs(now - before).toLocaleString("id-ID")} dari periode sebelumnya`;
}

export default async function ReportPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { token } = await requireConsole();
  const params = await searchParams;
  const brands = await consoleApi.brands(token);
  const now = today(new Date());

  // Everything from the address is checked: an unusable value falls back to the default.
  let period: Period = PERIODS.find(([value]) => value === params.periode)?.[0] ?? "30";
  const typed = { from: params.dari ?? "", to: params.sampai ?? "" };
  const isDate = (value: string) => /^20\d\d-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value));
  if (period === "pilih" && !(isDate(typed.from) && isDate(typed.to))) Object.assign(typed, periodRange("7", now));
  if (period === "pilih" && rangeProblem(typed.from, typed.to)) period = "30";
  const range = period === "pilih" ? typed : periodRange(period, now);
  const brand = brands.find((b) => b.slug === params.portal)?.slug ?? "";
  const status = STATUSES.find((s) => s === params.status) ?? "";

  const query = (dates: { from: string; to: string }) =>
    new URLSearchParams({ ...dates, ...(brand ? { brand } : {}), ...(status ? { status } : {}) });
  const [report, previous] = await Promise.all([loadReport(token, query(range)), loadReport(token, query(previousRange(range.from, range.to)))]);

  const { totals, portals } = report;
  const published = stageCount(report, "Terbit");
  const scheduled = stageCount(report, "Terjadwal");
  const waiting = stageCount(report, "Menunggu tinjauan");
  const labels = report.buckets.map((date) => formats[report.unit].format(new Date(date)));
  // A brand keeps the colour it has on the dashboard; past the palette they are drawn as one.
  const series: ChartSeries[] =
    brands.length <= SERIES.length
      ? portals.map((p) => ({ name: p.name, color: brandColor(brands.findIndex((b) => b.name === p.name)), values: p.published ?? [] }))
      : [{ name: "Semua portal", color: SERIES[0], values: report.buckets.map((_, i) => sum(portals.map((p) => p.published?.[i] ?? 0))) }];
  const problem = params.galat ? PROBLEMS[params.galat] : undefined;
  const download = `/laporan/unduh?${query(range)}`;

  return (
    <main>
      <PageHeader
        title="Laporan"
        description={`${longDate.format(new Date(range.from))} sampai ${longDate.format(new Date(range.to))}. Terbit dan terjadwal dihitung dari tanggal terbit, yang lain dari terakhir diubah.`}
        actions={
          totals.total > 0 && (
            <a href={download} download className={buttonClass("primary")}>
              <Icon name="download" />
              Unduh Excel
            </a>
          )
        }
      />

      {problem && <Notice tone="danger" className="mb-4">{problem}</Notice>}
      <ReportFilters
        key={`${range.from}-${range.to}`}
        brands={brands.map((b) => [b.slug, b.name] as const)}
        choice={{ periode: period, dari: range.from, sampai: range.to, portal: brand, status }}
      />

      {totals.total === 0 ? (
        <div className="mt-4">
          <EmptyState title="Tidak ada artikel di periode ini">Pilih periode yang lebih panjang, atau lepas saringan portal dan status.</EmptyState>
        </div>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Kpi icon={faFileLines} tint="bg-indigo-50 text-indigo-600" label="Total artikel" value={totals.total} note={change(totals.total, previous.totals.total)} />
            <Kpi icon={faCircleCheck} tint="bg-emerald-50 text-emerald-600" label="Terbit" value={published} note={change(published, stageCount(previous, "Terbit"))} />
            <Kpi icon={faCalendarDays} tint="bg-sky-50 text-sky-600" label="Terjadwal" value={scheduled} note={scheduled ? "Akan tayang otomatis" : "Tidak ada jadwal"} />
            <Kpi icon={faHourglassHalf} tint="bg-amber-50 text-amber-600" label="Belum terbit" value={totals.total - published - scheduled} note={`${waiting.toLocaleString("id-ID")} menunggu tinjauan`} />
          </dl>

          {published > 0 && (
            <section aria-labelledby="tren" className={`${cardClass} mt-4 p-5`}>
              <h2 id="tren" className="mb-4 text-base font-semibold">Artikel terbit per {UNIT[report.unit]}</h2>
              <PublishChart labels={labels} series={series} />
            </section>
          )}

          <section aria-labelledby="portal" className={`${cardClass} mt-4 overflow-hidden`}>
            <h2 id="portal" className="border-b border-slate-100 px-5 py-4 text-base font-semibold">Per portal</h2>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-200 text-sm tabular-nums">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3 text-left font-medium">Portal</th>
                    {report.stages.map((stage) => <th key={stage} scope="col" className="px-3 py-3 text-right font-medium">{stage}</th>)}
                    <th scope="col" className="px-5 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...portals, totals].map((row, i) => {
                    const total = i === portals.length;
                    return (
                      <tr key={total ? "" : row.name} className={total ? "border-t border-slate-300 bg-slate-50 font-semibold" : "hover:bg-slate-50/60"}>
                        <th scope="row" className="px-5 py-3 text-left font-medium text-slate-900">{row.name}</th>
                        {row.counts.map((count, c) => (
                          <td key={report.stages[c]} className={`px-3 py-3 text-right ${count ? "text-slate-900" : "text-slate-300"}`}>{count.toLocaleString("id-ID")}</td>
                        ))}
                        <td className="px-5 py-3 text-right font-semibold text-slate-900">{row.total.toLocaleString("id-ID")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Stretched, so the two cards end on the same line. */}
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <RankTable id="kategori" title="Per kategori" noun="Kategori" items={report.categories} />
            <RankTable id="penulis" title="Penulis teratas" noun="Penulis" items={report.authors} />
          </div>
        </>
      )}
    </main>
  );
}
