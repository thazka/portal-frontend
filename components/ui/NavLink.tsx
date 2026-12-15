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

export type ShellTone = "light" | "dark";

const SIDE = {
  light: {
    on: "bg-indigo-50 text-indigo-700",
    off: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  },
  dark: {
    on: "bg-white/10 text-white",
    off: "text-slate-400 hover:bg-white/5 hover:text-white",
  },
};

const STRIP = {
  light: {
    on: "bg-indigo-600 text-white",
    off: "text-slate-600 hover:bg-slate-100",
  },
  dark: {
    on: "bg-white text-slate-900",
    off: "text-slate-300 hover:bg-white/10",
  },
};

/** One entry of the side menu (desktop) or of the scrolling menu strip (small screens). */
export function NavLink({ item, tone, layout }: { item: NavItem; tone: ShellTone; layout: "side" | "strip" }) {
  const path = usePathname();
  const active = path === item.href || (item.match ?? []).some((p) => path === p || path.startsWith(`${p}/`));
  const look = (layout === "side" ? SIDE : STRIP)[tone][active ? "on" : "off"];
  const shape =
    layout === "side"
      ? "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
      : "inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium";
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${shape} ${look} transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`}
    >
      <Icon name={item.icon} className="size-[1.125rem] shrink-0" />
      {item.label}
    </Link>
  );
}
