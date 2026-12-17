import type { StaticImageData } from "next/image";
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

export function brandLogo(host: string): StaticImageData | undefined {
  return LOGOS[brandKey(host)];
}
