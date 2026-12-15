import { Roboto } from "next/font/google";
import Link from "next/link";
import type { LayoutProps } from "../types";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700", "900"], variable: "--font-roboto", display: "swap" });

export function SiteLayout({ brand, categories, latest, children }: LayoutProps) {
  return (
    <div className={`theme-c ${roboto.variable} min-h-screen bg-white font-cs text-cs-ink`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-cs-yellow focus:px-3 focus:py-2 focus:font-bold"
      >
        Lewati ke konten
      </a>

      {latest[0] && (
        <div className="bg-cs-line text-xs">
          <p className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2">
            <span className="shrink-0 font-bold">Breaking News</span>
            <Link href={`/berita/${latest[0].slug}`} className="truncate hover:underline">
              {latest[0].title}
            </Link>
          </p>
        </div>
      )}

      <header className="bg-cs-navy text-white">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 text-2xl font-black tracking-tight sm:text-3xl">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-md bg-cs-yellow text-lg font-black text-black">
              {brand.name.charAt(0)}
            </span>
            {brand.name}
          </Link>
        </div>
      </header>
      <nav aria-label="Kategori" className="bg-cs-tint">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <p className="hidden shrink-0 text-sm font-bold sm:block">Kategori</p>
          <ul className="scroll-strip flex gap-1.5 overflow-x-auto text-sm font-medium">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/kategori/${c.slug}`} className="block whitespace-nowrap bg-cs-navy px-3 py-1.5 text-white hover:bg-cs-navydk">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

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
          © {brand.name}. Konten pada situs ini adalah contoh fiktif untuk keperluan demo.
        </p>
      </footer>
    </div>
  );
}
