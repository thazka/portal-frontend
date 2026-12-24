import { themeA } from "./theme-a";
import { themeB } from "./theme-b";
import { themeC } from "./theme-c";
import type { ThemeId } from "./catalog";
import type { Theme } from "./types";

const themes: Record<ThemeId, Theme> = {
  "theme-a": themeA,
  "theme-b": themeB,
  "theme-c": themeC,
};

/** Unknown theme ids fall back to theme-a so a misconfigured brand still renders. */
export function getTheme(id: string): Theme {
  return themes[id as ThemeId] ?? themeA;
}

export type { Theme } from "./types";
