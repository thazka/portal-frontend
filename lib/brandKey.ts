/** "www.radargunbat.com" and "radargunbat.localhost" both give "radargunbat". Logos and brand colours use this. */
export function brandKey(primaryHost: string): string {
  return primaryHost.replace(/^www\./, "").split(".")[0];
}
