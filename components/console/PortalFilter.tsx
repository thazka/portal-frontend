"use client";

import { useRouter } from "next/navigation";
import { Select, type Option } from "@/components/ui/Select";

/** Narrows the portal table. Each option carries the address it leads to. */
export function PortalFilter({ value, options, hrefs }: { value: string; options: Option[]; hrefs: Record<string, string> }) {
  const router = useRouter();
  return <Select label="Saring portal" hideLabel className="w-52" value={value} options={options} highlight={value !== "semua"} onChange={(next) => router.push(hrefs[next])} />;
}
