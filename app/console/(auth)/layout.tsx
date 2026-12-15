import type { ReactNode } from "react";
import { consoleLogoutAction } from "@/app/console/actions";
import { requireConsole } from "@/lib/console/session";

export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const { user } = await requireConsole();
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <a href="/" className="font-semibold">
            Konsol <span className="font-normal text-slate-500">· Platform</span>
          </a>
          <nav aria-label="Menu konsol" className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <a href="/" className="hover:underline">Brand</a>
            <a href="/distribute" className="hover:underline">Tulis untuk banyak brand</a>
          </nav>
          <form action={consoleLogoutAction} className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">{user.name || user.email}</span>
            <button type="submit" className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100">Keluar</button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </>
  );
}
