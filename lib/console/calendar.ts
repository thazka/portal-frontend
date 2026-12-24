import { api } from "@/lib/admin/api";

export interface CalendarItem {
  id: string;
  brand: string;
  title: string;
  publishedAt: string;
}

export interface CalendarDay {
  date: string;
  published: number;
  scheduled: number;
  /** The first stories of the day. */
  preview: CalendarItem[];
}

export interface Calendar {
  days: CalendarDay[];
  /** Every story of the chosen day. */
  items: CalendarItem[];
}

export function loadCalendar(token: string, month: string, day: string, brand: string): Promise<Calendar> {
  return api<Calendar>("GET", `/v1/platform/calendar?${new URLSearchParams({ month, day, ...(brand ? { brand } : {}) })}`, { token });
}
