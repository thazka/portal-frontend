import Image, { type StaticImageData } from "next/image";
import { brandKey } from "@/lib/brandKey";
import arwanMedia from "@/public/logos/arwan-media.png";
import infoBubat from "@/public/logos/info-bubat.png";
import radarGunbat from "@/public/logos/radar-gunbat.png";

// Imported rather than linked by URL: the proxy rewrites every root path per brand, but not /_next/static.
const LOGOS: Record<string, StaticImageData> = {
  radargunbat: radarGunbat,
  arwanmedia: arwanMedia,
  infobubat: infoBubat,
};

/** The brand's logo, or its name set in type when the brand has no logo file. Meant for light backgrounds. */
export function BrandLogo({ host, name }: { host: string; name: string }) {
  const logo = LOGOS[brandKey(host)];
  if (!logo) return <span className="text-2xl font-bold tracking-tight sm:text-3xl">{name}</span>;
  return <Image src={logo} alt={name} priority sizes="260px" className="h-12 w-auto sm:h-14" />;
}
