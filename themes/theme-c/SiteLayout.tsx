import { Roboto } from "next/font/google";
import Link from "next/link";
import { BrandLogo } from "@/components/base/BrandLogo";
import { CategoryNav } from "@/components/base/CategoryNav";
import { brandKey } from "@/lib/brandKey";
import { formatDate } from "@/lib/format";
import type { LayoutProps } from "../types";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700", "900"], variable: "--font-roboto", display: "swap" });

export function SiteLayout({ brand, categories, latest, children }: LayoutProps) {
  return (
    <div data-brand={brandKey(brand.primaryHost)} className={`theme-c ${roboto.variable} min-h-screen bg-white font-cs text-cs-ink`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-cs-yellow focus:px-3 focus:py-2 focus:font-bold"
      >
        Lewati ke konten
      </a>

      <header>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/">
            <BrandLogo host={brand.primaryHost} name={brand.name} />
          </Link>
          <p className="hidden text-sm tabular-nums text-cs-mute sm:block">{formatDate(new Date().toISOString())}</p>
        </div>
        <div className="bg-cs-navy text-white">
          <CategoryNav
            categories={categories}
            className="mx-auto max-w-7xl px-4 text-sm font-medium"
            linkClassName="py-2.5 transition-colors"
            activeClassName="border-cs-yellow font-bold"
            idleClassName="border-transparent hover:border-white/50"
          />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>

      <footer className="mt-12 bg-cs-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-cs-yellow">Tentang {brand.name}</p>
            <p className="mt-3 text-sm leading-7 text-slate-100">{brand.tagline}</p>
          </div>
          <nav aria-label="Kanal">
            <p className="text-lg font-bold text-cs-yellow">Kategori</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/kategori/${c.slug}`} className="hover:underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Tulisan terbaru">
            <p className="text-lg font-bold text-cs-yellow">Terbaru</p>
            <ul className="mt-3 space-y-2 text-sm">
              {latest.slice(0, 3).map((a) => (
                <li key={a.id}>
                  <Link href={`/berita/${a.slug}`} className="leading-6 hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="bg-cs-yellow px-4 py-3 text-center text-sm font-medium text-black">
          © {new Date().getFullYear()} {brand.name}.
        </p>
      </footer>
    </div>
  );
}
