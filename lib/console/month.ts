/** Calendar arithmetic on plain "YYYY-MM" and "YYYY-MM-DD" strings; the dates themselves are Jakarta dates. */

export const GRID_DAYS = 42;
export const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const jakartaDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });
const monthName = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
const dayName = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const iso = (date: Date) => date.toISOString().slice(0, 10);

export const today = (now = new Date()) => jakartaDate.format(now);

/** A real date or month in a sensible range, otherwise null: the values come from the address bar. */
export function parseMonth(value: string | undefined): string | null {
  return value && /^20\d\d-(0[1-9]|1[0-2])$/.test(value) ? value : null;
}
export function parseDay(value: string | undefined): string | null {
  if (!value || !parseMonth(value.slice(0, 7)) || !/^\d{4}-\d\d-\d\d$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && iso(date) === value ? value : null;
}

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return iso(new Date(Date.UTC(y, m - 1 + by, 1))).slice(0, 7);
}

/** The dates of the grid: six weeks starting on the Monday on or before the first of the month. */
export function monthGrid(month: string): string[] {
  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  return Array.from({ length: GRID_DAYS }, (_, i) => iso(new Date(Date.UTC(y, m - 1, 1 - lead + i))));
}

export const monthLabel = (month: string) => monthName.format(new Date(`${month}-01T00:00:00Z`));
export const dayLabel = (day: string) => dayName.format(new Date(`${day}T00:00:00Z`));
