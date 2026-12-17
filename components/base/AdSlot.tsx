import type { ReactNode } from "react";

/** Standard IAB sizes. The box is reserved at full height, so a creative that loads late never shifts the page. */
const SIZES = {
  leaderboard: { box: "h-[100px] max-w-[320px] md:h-[90px] md:max-w-[728px]", label: "320×100 / 728×90" },
  rectangle: { box: "h-[250px] max-w-[300px]", label: "300×250" },
} as const;

/**
 * A place for an advertisement. Renders nothing until it is given a creative, so an unsold slot leaves no hole.
 * Set AD_PREVIEW=1 to see where the slots are.
 */
export function AdSlot({ size, className = "", children }: { size: keyof typeof SIZES; className?: string; children?: ReactNode }) {
  const preview = process.env.AD_PREVIEW === "1";
  if (!children && !preview) return null;
  const s = SIZES[size];
  return (
    <aside aria-label="Iklan" className={className}>
      <p className="mb-1 text-center text-xs text-neutral-600">Iklan</p>
      <div className={`mx-auto flex w-full items-center justify-center overflow-hidden ${s.box} ${children ? "" : "border border-dashed border-neutral-300 bg-neutral-50 text-xs text-neutral-600"}`}>
        {children ?? s.label}
      </div>
    </aside>
  );
}
