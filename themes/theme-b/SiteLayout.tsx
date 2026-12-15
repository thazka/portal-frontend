import { Inter } from "next/font/google";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { LayoutProps } from "../types";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

function Logo({ name, light }: { name: string; light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 text-2xl font-bold tracking-tight ${light ? "text-white" : "text-sm-ink"}`}>
      <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-sm bg-sm-red text-base font-bold text-white">
        {name.charAt(0)}
      </span>
      {name}
    </span>
  );
}

export function SiteLayout({ brand, categories, latest, children }: LayoutProps) {
  return (
    <div className={`theme-b ${inter.variable} min-h-screen bg-white font-sm text-sm-ink`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-sm-black focus:px-3 focus:py-2 focus:text-white"
      >
        Lewati ke konten
      </a>

      <div className="bg-sm-black text-xs text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
          <span>{formatDate(new Date().toISOString())}</span>
          <span>Situs demo</span>
        </div>
      </div>

      <header className="border-b border-sm-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-10 gap-y-2 px-4 py-4">
          <Link href="/">
            <Logo name={brand.name} />
          </Link>
          <nav aria-label="Kategori" className="scroll-strip -mx-1 w-full overflow-x-auto sm:mx-0 sm:w-auto sm:flex-1">
            <ul className="flex gap-1 px-1 text-[0.9375rem] font-medium text-neutral-700">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/kategori/${c.slug}`} className="block whitespace-nowrap rounded px-3 py-2 hover:text-sm-red">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 py-6">
        {children}
      </main>

      <footer className="mt-12 bg-sm-black text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Logo name={brand.name} light />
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
            © {brand.name}. Konten pada situs ini adalah contoh fiktif untuk keperluan demo.
          </p>
        </div>
      </footer>
    </div>
  );
}
