import { api } from "@/lib/admin/api";

export interface PortalCounts {
  name: string;
  /** Aligned with `ReportSummary.stages`. */
  counts: number[];
  total: number;
  /** Stories that went live, aligned with `ReportSummary.buckets`. */
  published?: number[];
}

export interface NameCount {
  name: string;
  published: number;
  total: number;
}

export interface ReportSummary {
  stages: string[];
  portals: PortalCounts[];
  totals: PortalCounts;
  unit: "day" | "week" | "month";
  buckets: string[];
  categories: NameCount[];
  authors: NameCount[];
}

export function loadReport(token: string, query: URLSearchParams): Promise<ReportSummary> {
  return api<ReportSummary>("GET", `/v1/platform/reports/articles?${query}`, { token });
}
