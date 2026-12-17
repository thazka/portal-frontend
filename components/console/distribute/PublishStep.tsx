import { buttonClass, cardClass, linkClass } from "@/components/ui/styles";
import { Badge } from "@/components/ui/ui";
import { formatSchedule } from "@/lib/console/schedule";
import type { DistributeBrand, Draft, Saved } from "./model";

/** Step 3: what happened to each version, with a way back to the ones that failed. */
export function PublishStep({
  brands,
  order,
  drafts,
  saved,
  errors,
  onFix,
  onRestart,
}: {
  brands: Map<string, DistributeBrand>;
  order: string[];
  drafts: Record<string, Draft>;
  saved: Record<string, Saved>;
  errors: Record<string, string>;
  onFix: (brand: string) => void;
  onRestart: () => void;
}) {
  const done = order.filter((slug) => saved[slug]).length;
  return (
    <section className={`${cardClass} overflow-hidden`}>
      <p role="status" className="border-b border-slate-100 px-5 py-4 text-base font-semibold">
        {done} dari {order.length} versi tersimpan
      </p>
      <ul className="divide-y divide-slate-100">
        {order.map((slug) => {
          const brand = brands.get(slug);
          const stored = saved[slug];
          return (
            <li key={slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
              <div className="min-w-0 flex-1 basis-64">
                <p className="truncate text-sm font-medium">{drafts[slug]?.title || "Belum ada versi"}</p>
                <p className="mt-0.5 text-xs text-slate-500">{brand?.name ?? slug}</p>
                {!stored && <p className="mt-1 text-sm text-red-700">{errors[slug] ?? "Belum disimpan."}</p>}
              </div>
              {stored ? (
                <>
                  {stored.publishedAt ? (
                    <Badge tone="info">Terjadwal {formatSchedule(stored.publishedAt)}</Badge>
                  ) : (
                    <Badge tone={stored.status === "PUBLISHED" ? "success" : "neutral"}>{stored.status === "PUBLISHED" ? "Terbit" : "Draf"}</Badge>
                  )}
                  {brand?.origin && (
                    <a className={`${linkClass} text-sm`} href={`${brand.origin}/admin/articles/${encodeURIComponent(stored.id)}`} target="_blank" rel="noopener noreferrer">
                      Buka di admin
                      <span className="sr-only"> {brand.name} (tab baru)</span>
                    </a>
                  )}
                </>
              ) : (
                <button type="button" onClick={() => onFix(slug)} className={buttonClass("secondary", "sm")}>Periksa</button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-slate-100 p-4">
        <button type="button" onClick={onRestart} className={buttonClass("primary")}>Tulis berita baru</button>
      </div>
    </section>
  );
}
