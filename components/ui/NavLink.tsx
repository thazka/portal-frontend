"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icons";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Other path prefixes that keep this item highlighted (an article's edit page belongs to "Artikel"). */
  match?: string[];
}

const SIDE = { on: "bg-indigo-50 text-indigo-700", off: "text-slate-600 hover:bg-slate-100 hover:text-slate-900" };
const STRIP = { on: "bg-indigo-600 text-white", off: "text-slate-600 hover:bg-slate-100" };

export function isActive(item: NavItem, path: string): boolean {
  return path === item.href || (item.match ?? []).some((p) => path === p || path.startsWith(`${p}/`));
}

/** One entry of the side menu (desktop) or of the scrolling menu strip (small screens). */
export function NavLink({ item, layout }: { item: NavItem; layout: "side" | "strip" }) {
  const path = usePathname();
  const active = isActive(item, path);
  const look = (layout === "side" ? SIDE : STRIP)[active ? "on" : "off"];
  const shape =
    layout === "side"
      ? "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium group-data-[collapsed=true]/shell:justify-center group-data-[collapsed=true]/shell:px-0"
      : "inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium";
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={layout === "side" ? item.label : undefined}
      className={`${shape} ${look} transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`}
    >
      <Icon name={item.icon} className="size-4.5 shrink-0" />
      <span className={layout === "side" ? "group-data-[collapsed=true]/shell:sr-only" : undefined}>{item.label}</span>
    </Link>
  );
}
