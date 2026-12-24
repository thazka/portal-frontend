import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { NavLink, type NavItem } from "@/components/ui/NavLink";
import { PageCrumb } from "@/components/ui/PageCrumb";
import { SidebarFrame } from "@/components/ui/SidebarFrame";
import { Avatar } from "@/components/ui/ui";

/**
 * Frame of the brand admin and of the console: a side menu on wide screens and a top bar with the current
 * section and the account menu. Small screens get the menu as a scrolling strip under the top bar.
 */
export function AppShell({
  title,
  subtitle,
  homeHref,
  nav,
  user,
  logoutAction,
  siteHref,
  sidebarCookie,
  defaultCollapsed,
  mark,
  width = "max-w-6xl",
  children,
}: {
  title: string;
  subtitle: string;
  homeHref: string;
  nav: NavItem[];
  user: { name: string; email: string };
  logoutAction: (formData: FormData) => void | Promise<void>;
  /** A link to the public site of this brand (not for the console). */
  siteHref?: string;
  /** Cookie that remembers a narrowed side menu; without it the menu cannot be narrowed. */
  sidebarCookie?: string;
  defaultCollapsed?: boolean;
  /** Logo of this area; without one the first letter of the title is used. */
  mark?: ReactNode;
  /** Widest the page content may get. */
  width?: string;
  children: ReactNode;
}) {
  const who = user.name || user.email;

  return (
    <SidebarFrame
      cookieName={sidebarCookie}
      defaultCollapsed={defaultCollapsed}
      menu={
        <>
          <a href={homeHref} className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-500 group-data-[collapsed=true]/shell:justify-center group-data-[collapsed=true]/shell:px-0">
            {mark ?? <Mark title={title} />}
            <span className="min-w-0 group-data-[collapsed=true]/shell:sr-only">
              <span className="block truncate text-[0.9375rem] font-semibold leading-5 tracking-tight text-slate-900">{title}</span>
              <span className="block truncate text-xs text-slate-500">{subtitle}</span>
            </span>
          </a>
          <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto p-3">
            {nav.map((item) => (
              <NavLink key={item.href} item={item} layout="side" />
            ))}
          </nav>
        </>
      }
      navbar={
        <>
          <a href={homeHref} aria-label={title} className="shrink-0 lg:hidden">
            {mark ?? <Mark title={title} />}
          </a>
          <div className="min-w-0 flex-1">
            <PageCrumb nav={nav} />
          </div>
          {siteHref && (
            <a href={siteHref} target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-500">
              <Icon name="external" className="size-4.5" />
              <span className="max-sm:sr-only">Lihat situs</span>
              <span className="sr-only">(tab baru)</span>
            </a>
          )}
          <button type="button" popoverTarget="account-menu" aria-label={`Akun ${who}`} className="flex shrink-0 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 sm:pr-2.5">
            <Avatar name={who} className="size-8 text-xs" />
            <span className="max-w-40 truncate text-sm font-medium text-slate-700 max-sm:hidden">{who}</span>
          </button>
          <div id="account-menu" popover="auto" className="fixed inset-auto right-4 top-14 m-0 w-60 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-lg">
            <div className="border-b border-slate-100 px-2.5 pb-2.5 pt-1.5">
              <p className="truncate text-sm font-medium">{who}</p>
              {user.name && <p className="truncate text-xs text-slate-500">{user.email}</p>}
            </div>
            <form action={logoutAction} className="pt-1.5">
              <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500">
                <Icon name="logout" className="size-4.5" />
                Keluar
              </button>
            </form>
          </div>
        </>
      }
      subnav={
        <nav aria-label="Menu utama" className="scroll-strip flex gap-1.5 overflow-x-auto px-4 pb-2.5 lg:hidden">
          {nav.map((item) => (
            <NavLink key={item.href} item={item} layout="strip" />
          ))}
        </nav>
      }
    >
      <div className={`mx-auto w-full px-4 py-6 sm:px-8 sm:py-8 ${width}`}>{children}</div>
    </SidebarFrame>
  );
}

function Mark({ title }: { title: string }) {
  return (
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
      {title.trim()[0]?.toUpperCase() ?? "•"}
    </span>
  );
}
