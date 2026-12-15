import { Poppins } from "next/font/google";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { LayoutProps } from "../types";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });

export function SiteLayout({ brand, categories, latest, children }: LayoutProps) {
  return (
    <div className={`theme-a ${poppins.variable} min-h-screen bg-white font-wn text-wn-ink`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-wn-black focus:px-3 focus:py-2 focus:text-white"
      >
        Lewati ke konten
      </a>

      <header>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 text-2xl font-bold uppercase tracking-tight sm:text-3xl">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-wn-red text-lg font-bold text-white">
              {brand.name.charAt(0)}
            </span>
            {brand.name}
          </Link>
          <p className="hidden text-sm text-wn-mute sm:block">{formatDate(new Date().toISOString())}</p>
        </div>
        <nav aria-label="Kategori" className="bg-linear-to-r from-wn-red to-wn-reddk">
          <ul className="scroll-strip mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 text-[0.8125rem] font-semibold uppercase tracking-wide text-white">
            <li>
              <Link href="/" className="block whitespace-nowrap px-3 py-3.5 hover:bg-black/15">
                Beranda
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/kategori/${c.slug}`} className="block whitespace-nowrap px-3 py-3.5 hover:bg-black/15">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>

      <footer className="mt-10 bg-wn-black text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="flex items-center gap-2.5 text-2xl font-bold uppercase tracking-tight">
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-wn-red text-lg">
                {brand.name.charAt(0)}
              </span>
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
                  <Link href={`/kategori/${c.slug}`} className="block rounded-md border border-white/25 px-3 py-1.5 text-sm hover:border-wn-red hover:bg-wn-red">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-slate-300">
            © {brand.name}. Konten pada situs ini adalah contoh fiktif untuk keperluan demo.
          </p>
        </div>
      </footer>
    </div>
  );
}
