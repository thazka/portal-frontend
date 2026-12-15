import type { ReactNode } from "react";

/** Centered card for the two login pages. */
export function AuthCard({ title, description, mark, children }: { title: string; description: string; mark: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 px-4 py-12 font-sans text-slate-900">
      <div className="w-full max-w-sm">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
          {mark.trim()[0]?.toUpperCase() ?? "•"}
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-sm leading-6 text-slate-600">{description}</p>
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">{children}</div>
      </div>
    </main>
  );
}
