import { OverlayCard, StackCard } from "@/components/base/cards";
import type { CategoryProps } from "../types";

export function CategoryPage({ category, articles }: CategoryProps) {
  const [first, ...rest] = articles;
  return (
    <div>
      <header className="border-b border-wn-line">
        <h1 className="-mb-px inline-block border-b-2 border-wn-red pb-2 text-2xl font-semibold sm:text-3xl">Kategori {category.name}</h1>
      </header>
      <p className="mt-3 text-sm text-wn-mute">{articles.length} berita</p>

      {!first ? (
        <p className="py-10 text-wn-mute">Belum ada berita pada kategori ini.</p>
      ) : (
        <>
          <div className="mt-6">
            <OverlayCard as="h2"
              a={first}
              art="a"
              priority
              ratio="aspect-4/5 sm:aspect-21/9"
              titleClass="text-2xl font-semibold leading-tight sm:text-4xl"
              sizes="(min-width: 1280px) 1216px, 100vw"
            />
          </div>
          <ul className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((a) => (
              <li key={a.id}>
                <StackCard as="h2" a={a} art="a" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" titleClass="text-sm font-semibold leading-snug" dateClass="text-xs text-wn-mute" />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
