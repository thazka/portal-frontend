import { themeA } from "./theme-a";
import { themeB } from "./theme-b";
import { themeC } from "./theme-c";
import type { Theme } from "./types";

const themes: Record<string, Theme> = {
  [themeA.id]: themeA,
  [themeB.id]: themeB,
  [themeC.id]: themeC,
};

/** Unknown theme ids fall back to theme-a so a misconfigured brand still renders. */
export function getTheme(id: string): Theme {
  return themes[id] ?? themeA;
}

export type { Theme } from "./types";
