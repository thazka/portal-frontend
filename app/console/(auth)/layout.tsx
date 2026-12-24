import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { consoleLogoutAction } from "@/app/console/actions";
import { AppShell } from "@/components/ui/AppShell";
import { NetworkMark } from "@/components/ui/NetworkMark";
import type { NavItem } from "@/components/ui/NavLink";
import { requireConsole } from "@/lib/console/session";

const NAV: NavItem[] = [
  { href: "/", label: "Ringkasan", icon: "grid" },
  { href: "/bahan", label: "Bahan berita", icon: "articles" },
  { href: "/distribute", label: "Tulis untuk banyak brand", icon: "sparkles" },
  { href: "/kalender", label: "Kalender publikasi", icon: "calendar" },
  { href: "/laporan", label: "Laporan", icon: "download" },
  { href: "/portal", label: "Portal & domain", icon: "globe" },
];

const SIDEBAR_COOKIE = "console_sidebar";

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const { user } = await requireConsole();
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === "1";
  return (
    <AppShell
      title="Konsol"
      subtitle="Jaringan berita"
      mark={<NetworkMark />}
      homeHref="/"
      nav={NAV}
      user={{ name: user.name, email: user.email }}
      logoutAction={consoleLogoutAction}
      sidebarCookie={SIDEBAR_COOKIE}
      defaultCollapsed={collapsed}
      width="max-w-360"
    >
      {children}
    </AppShell>
  );
}
