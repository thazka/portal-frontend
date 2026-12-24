import type { ReactNode } from "react";
import { logoutAction } from "@/app/manage/[site]/actions";
import { AppShell } from "@/components/ui/AppShell";
import type { NavItem } from "@/components/ui/NavLink";
import { getBrand } from "@/lib/api";
import { ADMIN_PATH, requireSession } from "@/lib/admin/session";

export default async function AuthedLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ site: string }>;
}) {
  const { site } = await params;
  const { user } = await requireSession(site);
  const brand = await getBrand(site);

  const nav: NavItem[] = [
    { href: ADMIN_PATH, label: "Artikel", icon: "articles", match: [`${ADMIN_PATH}/articles`] },
    { href: `${ADMIN_PATH}/media`, label: "Gambar", icon: "image" },
    ...(user.role === "BRAND_ADMIN"
      ? ([
          { href: `${ADMIN_PATH}/kategori`, label: "Kategori", icon: "tag" },
          { href: `${ADMIN_PATH}/users`, label: "Pengguna", icon: "users" },
        ] satisfies NavItem[])
      : []),
    { href: `${ADMIN_PATH}/account`, label: "Akun", icon: "user" },
  ];

  return (
    <AppShell
      title={brand?.name ?? site}
      subtitle="Ruang redaksi"
      homeHref={ADMIN_PATH}
      nav={nav}
      user={{ name: user.name, email: user.email }}
      logoutAction={logoutAction}
      siteHref="/"
    >
      {children}
    </AppShell>
  );
}
