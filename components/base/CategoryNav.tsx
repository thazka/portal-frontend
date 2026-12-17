"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import type { Category } from "@/types/api.types";

interface CategoryNavProps {
  categories: Category[];
  className?: string;
  linkClassName: string;
  activeClassName: string;
  idleClassName: string;
}

/**
 * Category menu that marks the current section. It reads the route segments below the brand layout, which are the
 * same on the server and in the browser even though the public URL is rewritten per host.
 */
export function CategoryNav({ categories, className = "", linkClassName, activeClassName, idleClassName }: CategoryNavProps) {
  const segments = useSelectedLayoutSegments();
  const current = segments[0] === "kategori" ? segments[1] : segments.length === 0 ? "" : null;
  const items = [{ id: "home", slug: "", name: "Beranda" }, ...categories];

  return (
    <nav aria-label="Kategori" className={`scroll-strip overflow-x-auto ${className}`}>
      <ul className="flex w-max gap-x-5 pr-8 lg:pr-0">
        {items.map((c) => (
          <li key={c.id}>
            <Link
              href={c.slug ? `/kategori/${c.slug}` : "/"}
              aria-current={c.slug === current ? "page" : undefined}
              className={`block whitespace-nowrap border-b-2 ${linkClassName} ${c.slug === current ? activeClassName : idleClassName}`}
            >
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
