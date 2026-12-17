import { Poppins } from "next/font/google";
import Link from "next/link";
import { BrandLogo } from "@/components/base/BrandLogo";
import { CategoryNav } from "@/components/base/CategoryNav";
import { brandKey } from "@/lib/brandKey";
import { formatDate } from "@/lib/format";
import type { LayoutProps } from "../types";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });

export function SiteLayout({ brand, categories, latest, children }: LayoutProps) {
  return (
    <div data-brand={brandKey(brand.primaryHost)} className={`theme-a ${poppins.variable} min-h-screen bg-white font-wn text-wn-ink`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-wn-black focus:px-3 focus:py-2 focus:text-white"
      >
        Lewati ke konten
      </a>

      <header>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5">
          <Link href="/">
            <BrandLogo host={brand.primaryHost} name={brand.name} />
          </Link>
          <p className="hidden text-sm text-wn-mute sm:block">{formatDate(new Date().toISOString())}</p>
        </div>
        <div className="bg-wn-red">
          <CategoryNav
            categories={categories}
            className="mx-auto max-w-7xl px-4 text-[0.8125rem] font-semibold uppercase tracking-wide text-white"
            linkClassName="px-1 py-2.5 transition-colors"
            activeClassName="border-white"
            idleClassName="border-transparent hover:border-white/60"
          />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>

      <footer className="mt-10 bg-wn-black text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="flex items-center gap-2.5 text-2xl font-bold uppercase tracking-tight">
              {brand.name}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">{brand.tagline}</p>
          </div>

          <nav aria-label="Berita terbaru">
            <p className="text-lg font-semibold">Berita terbaru</p>
            <ul className="mt-4 space-y-3 text-sm">
              {latest.slice(0, 3).map((a) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="leading-6 text-slate-200 hover:text-white hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Kanal berita">
            <p className="text-lg font-semibold">Kategori</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/kategori/${c.slug}`} className="block rounded-sm border border-white/25 px-3 py-1.5 text-sm hover:border-wn-red hover:bg-wn-red">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-slate-300">
            © {new Date().getFullYear()} {brand.name}.
          </p>
        </div>
      </footer>
    </div>
  );
}
