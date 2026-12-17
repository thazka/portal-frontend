"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";

/**
 * Side menu on the left, top bar and page on the right. When `cookieName` is given the top bar gets a button
 * that narrows the menu to icons; the choice is kept in a cookie so the server renders the right width on the
 * next visit (no jump after load). The menu hides its labels with `group-data-[collapsed=true]/shell:`.
 */
export function SidebarFrame({
  cookieName,
  defaultCollapsed = false,
  menu,
  navbar,
  subnav,
  children,
}: {
  cookieName?: string;
  defaultCollapsed?: boolean;
  menu: ReactNode;
  navbar: ReactNode;
  /** A second row under the top bar, for small screens. */
  subnav: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(Boolean(cookieName) && defaultCollapsed);
  const label = collapsed ? "Buka menu samping" : "Tutup menu samping";

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${cookieName}=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <div
      data-collapsed={collapsed}
      className={`group/shell min-h-dvh bg-slate-50 font-sans text-slate-900 lg:grid lg:transition-[grid-template-columns] lg:duration-200 motion-reduce:transition-none ${
        collapsed ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]" : "lg:grid-cols-[16rem_minmax(0,1fr)]"
      }`}
    >
      <aside className="hidden overflow-x-hidden border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        {menu}
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            {cookieName && (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={!collapsed}
                aria-label={label}
                title={label}
                className="-ml-2 hidden size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-500 lg:grid"
              >
                <Icon name="menu" className="size-5" />
              </button>
            )}
            {navbar}
          </div>
          {subnav}
        </header>
        {children}
      </div>
    </div>
  );
}
