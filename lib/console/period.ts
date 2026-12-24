/** The report's date ranges. Dates are YYYY-MM-DD as Jakarta reads them; arithmetic runs in UTC, which has no gaps. */
export const PERIODS = [
  ["7", "7 hari terakhir"],
  ["30", "30 hari terakhir"],
  ["bulan-ini", "Bulan ini"],
  ["bulan-lalu", "Bulan lalu"],
  ["pilih", "Pilih tanggal"],
] as const;

export type Period = (typeof PERIODS)[number][0];

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function periodRange(period: Exclude<Period, "pilih">, today: string): { from: string; to: string } {
  const [y, m, d] = today.split("-").map(Number);
  const at = (year: number, month: number, day: number) => iso(new Date(Date.UTC(year, month - 1, day)));
  if (period === "bulan-ini") return { from: at(y, m, 1), to: today };
  if (period === "bulan-lalu") return { from: at(y, m - 1, 1), to: at(y, m, 0) };
  return { from: at(y, m, d - Number(period) + 1), to: today };
}

/** Why a typed range cannot be exported, or "" when it can. The API allows at most one year. */
export function rangeProblem(from: string, to: string): string {
  if (!from || !to) return "Isi tanggal awal dan akhir.";
  if (from > to) return "Tanggal awal harus sebelum tanggal akhir.";
  return (Date.parse(to) - Date.parse(from)) / 86_400_000 >= 366 ? "Rentang paling panjang satu tahun." : "";
}

/** The range of the same length that ends the day before this one starts. */
export function previousRange(from: string, to: string): { from: string; to: string } {
  const day = 86_400_000;
  const start = Date.parse(from);
  const length = Date.parse(to) - start;
  return { from: iso(new Date(start - day - length)), to: iso(new Date(start - day)) };
}
