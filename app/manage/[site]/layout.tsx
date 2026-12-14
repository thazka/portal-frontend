import type { Metadata } from "next";
import type { ReactNode } from "react";

// Admin pages are never indexed and never cached.
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function ManageLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-slate-50 font-sans text-slate-900">{children}</div>;
}
