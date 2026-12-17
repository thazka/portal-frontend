import { Inter } from "next/font/google";
import Link from "next/link";
import { BrandLogo } from "@/components/base/BrandLogo";
import { CategoryNav } from "@/components/base/CategoryNav";
import { brandKey } from "@/lib/brandKey";
import { formatDate } from "@/lib/format";
import type { LayoutProps } from "../types";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export function SiteLayout({ brand, categories, latest, children }: LayoutProps) {
  return (
    <div data-brand={brandKey(brand.primaryHost)} className={`theme-b ${inter.variable} min-h-screen bg-white font-sm text-sm-ink`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-sm-black focus:px-3 focus:py-2 focus:text-white"
      >
        Lewati ke konten
      </a>

      <header className="border-b border-sm-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-10 gap-y-1 px-4 py-2.5">
          <Link href="/">
            <BrandLogo host={brand.primaryHost} name={brand.name} />
          </Link>
          <CategoryNav
            categories={categories}
            className="order-last w-full sm:order-none sm:w-auto sm:flex-1"
            linkClassName="py-2 text-[0.9375rem] font-medium transition-colors"
            activeClassName="border-sm-red text-sm-ink"
            idleClassName="border-transparent text-neutral-700 hover:text-sm-red"
          />
          <p className="ml-auto text-xs tabular-nums text-sm-mute">{formatDate(new Date().toISOString())}</p>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 py-6">
        {children}
      </main>

      <footer className="mt-12 bg-sm-black text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className="text-2xl font-bold tracking-tight">{brand.name}</p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-neutral-300">{brand.tagline}</p>
          </div>
          <nav aria-label="Kanal">
            <p className="text-base font-semibold">Kategori</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-neutral-300">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/kategori/${c.slug}`} className="hover:text-white hover:underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Artikel terbaru">
            <p className="text-base font-semibold">Artikel terbaru</p>
            <ul className="mt-4 space-y-3 text-sm text-neutral-300">
              {latest.slice(0, 3).map((a) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="leading-6 hover:text-white hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-neutral-300">
            © {new Date().getFullYear()} {brand.name}.
          </p>
        </div>
      </footer>
    </div>
  );
}
