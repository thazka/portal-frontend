// Publish times for a story sent to several brands. Pure, so the preview in the browser and the check on the
// server follow the same rules.

/** Minutes between one brand and the next; 0 publishes them all at once. */
export const SPACING_OPTIONS = [0, 15, 30, 60];

/**
 * One publish time per brand. The position is taken from the full order, so a brand keeps its time when the
 * others are already stored and only the failed ones are sent again.
 */
export function scheduleTimes(order: string[], startMs: number, spacingMinutes: number): Record<string, string> {
  if (Number.isNaN(startMs)) return {};
  return Object.fromEntries(order.map((brand, i) => [brand, new Date(startMs + i * spacingMinutes * 60_000).toISOString()]));
}

/** Why this cannot be used as a schedule, or null when it can. Expects the output of `toISOString`. */
export function scheduleProblem(iso: unknown, now: number): string | null {
  const ms = typeof iso === "string" ? Date.parse(iso) : NaN;
  // The round trip also refuses dates that do not exist, such as 30 February.
  if (Number.isNaN(ms) || new Date(ms).toISOString() !== iso) return "Waktu jadwal tidak valid.";
  if (ms <= now) return "Waktu jadwal sudah lewat. Pilih waktu baru.";
  const limit = new Date(now);
  limit.setUTCFullYear(limit.getUTCFullYear() + 2); // the API refuses anything further ahead
  return ms > limit.getTime() ? "Jadwal maksimal dua tahun ke depan." : null;
}

/** An instant as the editor reads it, in the browser's own time zone. Client components only. */
export function formatSchedule(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}
