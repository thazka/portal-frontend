"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { CategoryBadge, DateMeta } from "@/components/base/cards";
import { Cover } from "@/components/base/Cover";
import type { CategoryGroup } from "@/lib/group";

/**
 * Heading with category tabs on its right, and the matching posts below.
 * Every panel is in the HTML from the first response (hidden ones carry the `hidden` attribute),
 * so crawlers and no-JS readers still get all the links.
 */
export function CategoryTabs({ title, groups }: { title: string; groups: CategoryGroup[] }) {
  const [active, setActive] = useState(0);
  const base = useId();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-cs-line">
        <h2 className="-mb-px border-b-[3px] border-cs-navy pb-2 text-2xl font-bold">{title}</h2>
        <div role="tablist" aria-label={title} className="scroll-strip flex max-w-full gap-1 overflow-x-auto pb-2">
          {groups.map((g, i) => (
            <button
              key={g.slug}
              id={`${base}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${base}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") setActive((active + 1) % groups.length);
                if (e.key === "ArrowLeft") setActive((active - 1 + groups.length) % groups.length);
              }}
              className={`whitespace-nowrap px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                i === active ? "bg-cs-yellow text-black" : "bg-cs-navy text-white hover:bg-cs-navydk"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {groups.map((g, i) => (
        <div key={g.slug} id={`${base}-panel-${i}`} role="tabpanel" aria-labelledby={`${base}-tab-${i}`} hidden={i !== active} className="pt-6">
          <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">
            {g.items.slice(0, 4).map((a) => (
              <li key={a.id}>
                <Link href={`/berita/${a.slug}`} className="group flex gap-4">
                  <div className="relative aspect-4/5 w-28 shrink-0 self-start overflow-hidden sm:w-36">
                    <Cover src={a.coverImageUrl} seed={a.slug} art="c" alt="" sizes="144px" />
                  </div>
                  <div className="min-w-0">
                    <CategoryBadge slug={a.category.slug} name={a.category.name} variant="yellow" />
                    <h3 className="mt-2 text-balance text-base font-bold leading-snug group-hover:underline sm:text-lg">{a.title}</h3>
                    <DateMeta iso={a.publishedAt} className="mt-2 text-xs text-cs-mute" />
                    <p className="mt-2 hidden text-sm leading-6 text-cs-mute sm:line-clamp-3">{a.excerpt}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href={`/kategori/${g.slug}`} className="inline-block bg-cs-navy px-5 py-2 text-sm font-semibold text-white hover:bg-cs-navydk">
              Lihat semua {g.name}
            </Link>
          </p>
        </div>
      ))}
    </div>
  );
}
