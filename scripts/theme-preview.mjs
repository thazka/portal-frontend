// Takes the picture of a theme that the console shows when a portal picks its look.
//
//   pnpm theme:preview theme-a https://a-site-that-uses-it.com
//
// Uses the Chrome or Edge already installed (set CHROME_PATH if it is somewhere else). The page is laid
// out 1280px wide and captured at half size.
import { execFileSync } from "node:child_process";
import { existsSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [theme, url] = process.argv.slice(2);
if (!/^theme-[a-z0-9-]+$/.test(theme ?? "") || !/^https?:\/\//.test(url ?? "")) {
  console.error("Pemakaian: pnpm theme:preview <theme-id> <url situs yang memakai tema itu>");
  process.exit(1);
}
const folder = join(import.meta.dirname, "..", "themes", theme);
if (!existsSync(folder)) {
  console.error(`Folder themes/${theme} belum ada.`);
  process.exit(1);
}

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!browser) {
  console.error("Chrome atau Edge tidak ditemukan. Isi CHROME_PATH.");
  process.exit(1);
}

const out = join(folder, "preview.png");
rmSync(out, { force: true });
const profile = join(tmpdir(), "theme-preview-profile");
execFileSync(browser, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--window-size=1280,800",
  "--force-device-scale-factor=0.5",
  "--virtual-time-budget=10000", // lets pictures that load lazily arrive
  `--user-data-dir=${profile}`,
  `--screenshot=${out}`,
  url,
], { stdio: "ignore", timeout: 60_000 });
console.log(`${out} (${Math.round(statSync(out).size / 1024)} KB). Periksa gambarnya sebelum di-commit.`);
