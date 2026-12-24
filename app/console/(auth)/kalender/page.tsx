import type { Metadata } from "next";
import Link from "next/link";
import { PortalFilter } from "@/components/console/PortalFilter";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { Badge, PageHeader } from "@/components/ui/ui";
import { consoleApi } from "@/lib/console/api";
import { loadCalendar } from "@/lib/console/calendar";
import { dayLabel, monthGrid, monthLabel, parseDay, parseMonth, shiftMonth, today, WEEKDAYS } from "@/lib/console/month";
import { requireConsole } from "@/lib/console/session";
import { siteOrigin } from "@/lib/seo";

export const metadata: Metadata = { title: "Kalender publikasi · Konsol" };

const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const ALL = "semua";

type Search = { bulan?: string; hari?: string; portal?: string };

/** What went live and what is scheduled, across every portal, one month at a time. */
export default async function CalendarPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { token } = await requireConsole();
  const params = await searchParams;
  const now = new Date();
  const current = today(now);

  const chosenDay = parseDay(params.hari);
  const month = parseMonth(params.bulan) ?? chosenDay?.slice(0, 7) ?? current.slice(0, 7);
  const grid = monthGrid(month);
  const day = chosenDay && grid.includes(chosenDay) ? chosenDay : current.startsWith(month) ? current : `${month}-01`;

  const brands = await consoleApi.brands(token);
  const brand = brands.find((b) => b.slug === params.portal);
  const { days, items } = await loadCalendar(token, month, day, brand?.slug ?? "");

  const byDate = new Map(days.map((d) => [d.date, d]));
  const bySlug = new Map(brands.map((b) => [b.slug, b]));
  const href = (next: { bulan?: string; hari?: string; portal?: string }) => {
    const query = new URLSearchParams();
    const portal = next.portal ?? brand?.slug;
    query.set("bulan", next.bulan ?? month);
    if (next.hari) query.set("hari", next.hari);
    if (portal && portal !== ALL) query.set("portal", portal);
    return `/kalender?${query}`;
  };
  const scheduled = (iso: string) => new Date(iso) > now;

  return (
    <main>
      <PageHeader title="Kalender publikasi" description="Artikel yang sudah terbit dan yang terjadwal di semua portal. Waktu dalam WIB." />

      {/* No overflow-hidden here: it would cut the filter's list off. */}
      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-3">
          <div className="flex items-center gap-2">
            <Link href={href({ bulan: shiftMonth(month, -1) })} aria-label="Bulan sebelumnya" className={buttonClass("secondary", "sm")}>‹</Link>
            <h2 aria-live="polite" className="w-40 text-center font-semibold text-slate-900">{monthLabel(month)}</h2>
            <Link href={href({ bulan: shiftMonth(month, 1) })} aria-label="Bulan berikutnya" className={buttonClass("secondary", "sm")}>›</Link>
            <Link href={href({ bulan: current.slice(0, 7), hari: current })} className={buttonClass("ghost", "sm")}>Hari ini</Link>
          </div>
          <PortalFilter
            value={brand?.slug ?? ALL}
            options={[[ALL, "Semua portal"], ...brands.map((b) => [b.slug, b.name] as const)]}
            hrefs={Object.fromEntries([ALL, ...brands.map((b) => b.slug)].map((slug) => [slug, href({ portal: slug, hari: day })]))}
          />
        </div>

        <div className="grid grid-cols-7 border-b border-slate-100 text-center text-xs font-medium text-slate-500">
          {WEEKDAYS.map((name) => (
            <span key={name} aria-hidden="true" className="py-2">{name}</span>
          ))}
        </div>
        <ol className="grid grid-cols-7 gap-px overflow-hidden rounded-b-xl bg-slate-100">
          {grid.map((date) => {
            const entry = byDate.get(date);
            const total = entry ? entry.published + entry.scheduled : 0;
            const inMonth = date.startsWith(month);
            const selected = date === day;
            return (
              <li key={date} className="min-w-0">
                <Link
                  href={href({ hari: date })}
                  scroll={false}
                  aria-current={selected ? "date" : undefined}
                  aria-label={`${dayLabel(date)}: ${entry?.published ?? 0} terbit, ${entry?.scheduled ?? 0} terjadwal`}
                  className={`flex h-full min-h-16 flex-col gap-1 p-1.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 sm:min-h-28 ${selected ? "bg-indigo-50 ring-2 ring-inset ring-indigo-500" : inMonth ? "bg-white hover:bg-slate-50" : "bg-slate-50 hover:bg-slate-100"}`}
                >
                  <span className={`grid size-6 place-items-center rounded-full text-xs tabular-nums ${date === current ? "bg-indigo-600 font-semibold text-white" : inMonth ? "text-slate-700" : "text-slate-400"}`}>
                    {Number(date.slice(8))}
                  </span>
                  {entry && (
                    <>
                      <span className="text-center text-xs font-medium text-slate-600 sm:hidden">{total}</span>
                      <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                        {entry.preview.map((item) => (
                          <span key={item.id} className={`truncate rounded px-1.5 py-0.5 text-xs ${scheduled(item.publishedAt) ? "bg-amber-50 text-amber-900" : "bg-indigo-50 text-indigo-900"}`}>
                            {item.title}
                          </span>
                        ))}
                        {total > entry.preview.length && <span className="px-1.5 text-xs text-slate-500">+{total - entry.preview.length} lagi</span>}
                      </span>
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="hari" className={`${cardClass} mt-4`}>
        <h2 id="hari" className="border-b border-slate-200 px-5 py-3 font-semibold text-slate-900">{dayLabel(day)}</h2>
        {items.length === 0 ? (
          <p role="status" className="px-5 py-10 text-center text-sm text-slate-600">Tidak ada artikel terbit atau terjadwal di tanggal ini.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const site = bySlug.get(item.brand);
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                  <time dateTime={item.publishedAt} className="w-12 tabular-nums text-slate-500">{clock.format(new Date(item.publishedAt))}</time>
                  <div className="min-w-0 flex-1 basis-60">
                    {site?.primaryHost ? (
                      <a href={`${siteOrigin(site)}/admin/articles/${item.id}`} target="_blank" rel="noopener noreferrer" className="font-medium text-slate-900 hover:text-indigo-700">
                        {item.title}
                        <span className="sr-only"> (buka di admin, tab baru)</span>
                      </a>
                    ) : (
                      <span className="font-medium text-slate-900">{item.title}</span>
                    )}
                    <p className="text-slate-500">{site?.name ?? item.brand}</p>
                  </div>
                  <Badge tone={scheduled(item.publishedAt) ? "warning" : "success"}>{scheduled(item.publishedAt) ? "Terjadwal" : "Terbit"}</Badge>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
