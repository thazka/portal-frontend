import type { ReactNode } from "react";
import { consoleLogoutAction } from "@/app/console/actions";
import { AppShell } from "@/components/ui/AppShell";
import type { NavItem } from "@/components/ui/NavLink";
import { requireConsole } from "@/lib/console/session";

const NAV: NavItem[] = [
  { href: "/", label: "Brand", icon: "grid" },
  { href: "/distribute", label: "Tulis untuk banyak brand", icon: "sparkles" },
];

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const { user } = await requireConsole();
  return (
    <AppShell
      tone="dark"
      title="Konsol"
      subtitle="Platform"
      homeHref="/"
      nav={NAV}
      user={{ name: user.name, email: user.email }}
      logoutAction={consoleLogoutAction}
    >
      {children}
    </AppShell>
  );
}
