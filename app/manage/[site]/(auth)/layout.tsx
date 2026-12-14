import type { ReactNode } from "react";
import { logoutAction } from "@/app/manage/[site]/actions";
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

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <a href={ADMIN_PATH} className="font-semibold">
            {brand?.name ?? site} <span className="font-normal text-slate-500">· Admin</span>
          </a>
          <form action={logoutAction} className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">{user.name || user.email}</span>
            <button type="submit" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100">
              Keluar
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </>
  );
}
