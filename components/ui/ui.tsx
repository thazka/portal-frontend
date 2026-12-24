import Link from "next/link";
import type { ReactNode } from "react";
import { pageNumbers } from "@/lib/pageNumbers";
import { badgeTones, buttonClass, cardClass, noticeTones, type Tone } from "@/components/ui/styles";

/** Title row of a page: heading, one line of help, and the main action on the right. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-6">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>}
      </div>
      {actions && <div className="flex min-w-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** A message box. `alert` interrupts screen readers (errors); `status` waits its turn (confirmations). */
export function Notice({ tone = "neutral", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <p role={tone === "danger" ? "alert" : "status"} className={`rounded-lg border px-3.5 py-2.5 text-sm leading-6 ${noticeTones[tone]} ${className}`}>
      {children}
    </p>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeTones[tone]}`}>
      {children}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`${cardClass} ${className}`}>{children}</section>;
}

/** A card with its own title, for the groups of a long form. */
export function Panel({ title, description, children, className = "" }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`${cardClass} ${className}`}>
      <header className="border-b border-slate-100 px-5 py-3.5">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>}
      </header>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: { href: string; label: string } }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <p className="text-base font-medium text-slate-900">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-600">{children}</p>}
      {action && (
        <Link href={action.href} className={`${buttonClass("primary")} mt-5`}>
          {action.label}
        </Link>
      )}
    </div>
  );
}

/** Previous / next links around the page numbers. Small screens get the counter instead of the numbers. */
export function Pager({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (page: number) => string }) {
  if (pages <= 1) return null;
  const number = "grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
  return (
    <nav aria-label="Halaman" className="mt-5 flex items-center justify-between gap-3 text-sm">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={buttonClass("secondary", "sm")}>← Sebelumnya</Link>
      ) : (
        <span />
      )}
      <span className="text-slate-600 sm:hidden">Halaman {page} dari {pages}</span>
      <ol className="flex items-center gap-1 max-sm:hidden">
        {pageNumbers(page, pages).map((n, i) => (
          <li key={n === "gap" ? `gap-${i}` : n}>
            {n === "gap" ? (
              <span aria-hidden="true" className="grid h-9 w-7 place-items-center text-slate-400">…</span>
            ) : (
              <Link href={hrefFor(n)} aria-label={`Halaman ${n}`} aria-current={n === page ? "page" : undefined}
                className={`${number} ${n === page ? "bg-indigo-600 text-white" : "text-slate-700 hover:bg-slate-100"}`}>
                {n}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className={buttonClass("secondary", "sm")}>Berikutnya →</Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** Round tile with the initials of a person or a brand. */
export function Avatar({ name, className = "size-9 text-sm" }: { name: string; className?: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-indigo-100 font-semibold text-indigo-700 ${className}`}>
      {initials}
    </span>
  );
}
