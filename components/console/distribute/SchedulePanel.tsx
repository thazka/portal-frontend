"use client";

import { buttonClass, errorClass, fieldClass, hintClass, labelClass } from "@/components/ui/styles";
import { formatSchedule, scheduleProblem, scheduleTimes, SPACING_OPTIONS } from "@/lib/console/schedule";

export interface Schedule {
  /** Value of a datetime-local input: the browser's own time zone. */
  start: string;
  spacing: number;
}

/** When each brand's version goes live. `order` is every brand of the run; `open` are those not stored yet. */
export function SchedulePanel({
  value,
  onChange,
  order,
  open,
  nameOf,
  disabled,
  onConfirm,
}: {
  value: Schedule;
  onChange: (next: Schedule) => void;
  order: string[];
  open: string[];
  nameOf: (slug: string) => string;
  disabled: boolean;
  onConfirm: (times: Record<string, string>) => void;
}) {
  const times = scheduleTimes(order, new Date(value.start).getTime(), value.spacing);
  const problemNow = () => open.map((slug) => scheduleProblem(times[slug], Date.now())).find(Boolean) ?? null;
  const problem = value.start && open.length > 0 ? problemNow() : null;

  function confirmSchedule() {
    // Checked again: the panel may have been open long enough for the time to pass.
    const late = problemNow();
    if (late) return alert(late);
    if (confirm(`Jadwalkan ${open.length} artikel pada waktu yang tertera?`)) onConfirm(times);
  }

  return (
    <div id="schedule-panel" className="mb-3 border-b border-slate-100 pb-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="schedule-start" className={labelClass}>Mulai terbit</label>
          <input id="schedule-start" type="datetime-local" value={value.start} onChange={(e) => onChange({ ...value, start: e.target.value })}
            aria-invalid={!!problem} aria-describedby="schedule-hint schedule-err" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="schedule-spacing" className={labelClass}>Jeda antar brand</label>
          <select id="schedule-spacing" value={value.spacing} onChange={(e) => onChange({ ...value, spacing: Number(e.target.value) })} className={fieldClass}>
            {SPACING_OPTIONS.map((m) => (
              <option key={m} value={m}>{m === 0 ? "Serentak" : `${m} menit`}</option>
            ))}
          </select>
        </div>
      </div>
      <p id="schedule-hint" className={hintClass}>
        Zona waktu {Intl.DateTimeFormat().resolvedOptions().timeZone}. Artikel tampil sekitar satu menit setelah jadwal.
      </p>
      {problem && <p id="schedule-err" role="alert" className={errorClass}>{problem}</p>}
      {value.start && !problem && open.length > 0 && (
        <ul aria-label="Jam tayang per brand" className="mt-2 max-h-40 overflow-y-auto text-sm">
          {open.map((slug) => (
            <li key={slug} className="flex justify-between gap-3 py-0.5">
              <span className="truncate">{nameOf(slug)}</span>
              <span className="shrink-0 tabular-nums text-slate-600">{times[slug] && formatSchedule(times[slug])}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex justify-end">
        <button type="button" onClick={confirmSchedule} disabled={disabled || !value.start || !!problem} className={buttonClass("primary")}>
          Jadwalkan {open.length} artikel
        </button>
      </div>
    </div>
  );
}
