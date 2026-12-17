import Image from "next/image";
import { brandLogo } from "@/lib/brandLogos";

export function hasBrandLogo(host: string): boolean {
  return Boolean(brandLogo(host));
}

/** The brand's logo, or its name set in type when the brand has no logo file. Meant for light backgrounds. */
export function BrandLogo({ host, name, className = "h-12 w-auto sm:h-14" }: { host: string; name: string; className?: string }) {
  const logo = brandLogo(host);
  if (!logo) return <span className="text-2xl font-bold tracking-tight sm:text-3xl">{name}</span>;
  return <Image src={logo} alt={name} priority sizes="260px" className={className} />;
}
