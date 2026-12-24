import type { StaticImageData } from "next/image";
import themeA from "./theme-a/preview.png";
import themeB from "./theme-b/preview.png";
import themeC from "./theme-c/preview.png";

/**
 * What the console shows for each theme. Kept apart from the theme code so choosing a theme does not
 * load any of it.
 *
 * To add a theme: make themes/theme-x, take its picture with `pnpm theme:preview theme-x <url>`, add it
 * here and in index.ts (the type checker fails while either is missing), and add its id to Themes in
 * portal-backend/internal/ops/ops.go.
 */
export const THEME_CATALOG = {
  "theme-a": { label: "Tema A", note: "Padat, banyak berita sekaligus", preview: themeA },
  "theme-b": { label: "Tema B", note: "Foto besar di bagian atas", preview: themeB },
  "theme-c": { label: "Tema C", note: "Judul utama di samping foto", preview: themeC },
} satisfies Record<string, { label: string; note: string; preview: StaticImageData }>;

export type ThemeId = keyof typeof THEME_CATALOG;
