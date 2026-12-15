import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import { NavLink, type NavItem, type ShellTone } from "@/components/ui/NavLink";
import { Avatar } from "@/components/ui/ui";

const LOOK = {
  light: {
    root: "bg-slate-50 text-slate-900",
    aside: "border-r border-slate-200 bg-white",
    brand: "text-slate-900",
    sub: "text-slate-500",
    divider: "border-slate-200",
    name: "text-slate-900",
    mail: "text-slate-500",
    action: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    mobile: "border-b border-slate-200 bg-white/95",
  },
  dark: {
    root: "bg-slate-50 text-slate-900",
    aside: "bg-slate-900",
    brand: "text-white",
    sub: "text-slate-400",
    divider: "border-white/10",
    name: "text-white",
    mail: "text-slate-400",
    action: "text-slate-300 hover:bg-white/10 hover:text-white",
    mobile: "bg-slate-900",
  },
} as const;

/**
 * Frame of the brand admin and of the console: a side menu on wide screens, a top bar with a scrolling
 * menu strip on small ones. `tone="dark"` marks the platform console so nobody mixes it up with a brand.
 */
export function AppShell({
  tone,
  title,
  subtitle,
  homeHref,
  nav,
  user,
  logoutAction,
  siteHref,
  children,
}: {
  tone: ShellTone;
  title: string;
  subtitle: string;
  homeHref: string;
  nav: NavItem[];
  user: { name: string; email: string };
  logoutAction: (formData: FormData) => void | Promise<void>;
  /** A link to the public site of this brand (not for the console). */
  siteHref?: string;
  children: ReactNode;
}) {
  const t = LOOK[tone];
  const who = user.name || user.email;
  const logout = (
    <form action={logoutAction}>
      <button type="submit" className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${t.action}`}>
        <Icon name="logout" className="size-[1.125rem]" />
        Keluar
      </button>
    </form>
  );

  return (
    <div className={`min-h-dvh font-sans lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] ${t.root}`}>
      <aside className={`hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col ${t.aside}`}>
        <a href={homeHref} className="flex items-center gap-3 px-5 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-500">
          <Mark title={title} />
          <span className="min-w-0">
            <span className={`block truncate text-sm font-semibold ${t.brand}`}>{title}</span>
            <span className={`block truncate text-xs ${t.sub}`}>{subtitle}</span>
          </span>
        </a>
        <nav aria-label="Menu utama" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {nav.map((item) => (
            <NavLink key={item.href} item={item} tone={tone} layout="side" />
          ))}
        </nav>
        <div className={`space-y-1 border-t px-3 py-3 ${t.divider}`}>
          {siteHref && (
            <a href={siteHref} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${t.action}`}>
              <Icon name="external" className="size-[1.125rem]" />
              Lihat situs
              <span className="sr-only">(tab baru)</span>
            </a>
          )}
          {logout}
          <div className="flex items-center gap-3 px-3 pt-2">
            <Avatar name={who} />
            <span className="min-w-0">
              <span className={`block truncate text-sm font-medium ${t.name}`}>{who}</span>
              {user.name && <span className={`block truncate text-xs ${t.mail}`}>{user.email}</span>}
            </span>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className={`sticky top-0 z-20 backdrop-blur lg:hidden ${t.mobile}`}>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <a href={homeHref} className="flex min-w-0 items-center gap-2.5">
              <Mark title={title} small />
              <span className={`truncate text-sm font-semibold ${t.brand}`}>{title}</span>
            </a>
            <form action={logoutAction}>
              <button type="submit" aria-label="Keluar" title="Keluar" className={`grid size-9 place-items-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${t.action}`}>
                <Icon name="logout" className="size-5" />
              </button>
            </form>
          </div>
          <nav aria-label="Menu utama" className="scroll-strip flex gap-1.5 overflow-x-auto px-4 pb-2.5">
            {nav.map((item) => (
              <NavLink key={item.href} item={item} tone={tone} layout="strip" />
            ))}
          </nav>
        </header>
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-9">{children}</div>
      </div>
    </div>
  );
}

function Mark({ title, small }: { title: string; small?: boolean }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-lg bg-indigo-600 font-bold text-white shadow-sm ${small ? "size-8 text-sm" : "size-10 text-base"}`}>
      {title.trim()[0]?.toUpperCase() ?? "•"}
    </span>
  );
}
