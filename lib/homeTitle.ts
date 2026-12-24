import { clip } from "./clip";

/** Search results show about 60 characters of a title; under 50 leaves room unused. */
export const TITLE_MIN = 50;
export const TITLE_MAX = 60;

const DEFAULT_TAGLINE = "Berita Terkini Hari Ini";

/** The home page's full title before it is cut. The brand name leads so it survives the cut. */
export function fullHomeTitle(name: string, tagline: string): string {
  return `${name.trim()} - ${tagline.trim() || DEFAULT_TAGLINE}`;
}

export function homeTitle(name: string, tagline: string): string {
  return clip(fullHomeTitle(name, tagline), TITLE_MAX);
}
