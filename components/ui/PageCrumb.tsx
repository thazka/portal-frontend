"use client";

import { usePathname } from "next/navigation";
import { isActive, type NavItem } from "@/components/ui/NavLink";

/** The name of the section being viewed, shown in the top bar. */
export function PageCrumb({ nav }: { nav: NavItem[] }) {
  const path = usePathname();
  const current = nav.find((item) => isActive(item, path));
  return <span className="truncate text-sm font-medium text-slate-900">{current?.label}</span>;
}
