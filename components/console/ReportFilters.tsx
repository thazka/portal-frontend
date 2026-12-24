"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cardClass, errorClass, fieldClass } from "@/components/ui/styles";
import { Select, type Option } from "@/components/ui/Select";
import { PERIODS, rangeProblem } from "@/lib/console/period";

const STATUSES: Option[] = [
  ["", "Semua status"],
  ["DRAFT", "Draf"],
  ["REVIEW", "Menunggu tinjauan"],
  ["APPROVED", "Siap terbit"],
  ["SCHEDULED", "Terjadwal"],
  ["PUBLISHED", "Terbit"],
];

export interface ReportChoice {
  periode: string;
  dari: string;
  sampai: string;
  portal: string;
  status: string;
}

/** The one row that decides what the whole page, and its download, shows. The choice lives in the address. */
export function ReportFilters({ brands, choice }: { brands: Option[]; choice: ReportChoice }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [dates, setDates] = useState({ dari: choice.dari, sampai: choice.sampai });
  const problem = choice.periode === "pilih" ? rangeProblem(dates.dari, dates.sampai) : "";

  function apply(change: Partial<ReportChoice>) {
    const next = { ...choice, ...dates, ...change };
    const query = new URLSearchParams({ periode: next.periode });
    if (next.periode === "pilih") {
      query.set("dari", next.dari);
      query.set("sampai", next.sampai);
    }
    if (next.portal) query.set("portal", next.portal);
    if (next.status) query.set("status", next.status);
    startTransition(() => router.push(`/laporan?${query}`, { scroll: false }));
  }

  return (
    // No overflow-hidden here: it would cut the drop-down lists off.
    <div aria-busy={pending} className={`${cardClass} flex flex-wrap items-end gap-3 p-3`}>
      <Select label="Periode" className="w-full sm:w-48" value={choice.periode} options={PERIODS} onChange={(periode) => apply({ periode })} />
      {choice.periode === "pilih" &&
        ([["dari", "Dari"], ["sampai", "Sampai"]] as const).map(([key, label]) => (
          <label key={key} className="block w-full text-xs font-medium text-slate-500 sm:w-40">
            {label}
            <input type="date" value={dates[key]} min="2020-01-01" aria-invalid={!!problem} className={`${fieldClass} mt-1! h-10`}
              onChange={(e) => {
                const next = { ...dates, [key]: e.target.value };
                setDates(next);
                if (!rangeProblem(next.dari, next.sampai)) apply(next);
              }} />
          </label>
        ))}
      <Select label="Portal" className="w-full sm:w-56" value={choice.portal} options={[["", "Semua portal"], ...brands]} highlight={choice.portal !== ""} onChange={(portal) => apply({ portal })} />
      <Select label="Status" className="w-full sm:w-48" value={choice.status} options={STATUSES} highlight={choice.status !== ""} onChange={(status) => apply({ status })} />
      {pending && <p role="status" className="pb-2.5 text-sm text-slate-500">Memuat…</p>}
      {problem && <p role="alert" className={`${errorClass} w-full`}>{problem}</p>}
    </div>
  );
}
