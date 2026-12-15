import { normalizeHost } from "@/lib/tenant";

/** The console answers on this host only (e.g. console.example.com). Unset: there is no console. */
export function consoleHost(): string {
  return normalizeHost(process.env.CONSOLE_HOST ?? "");
}
