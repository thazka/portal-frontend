// Category colours. Full class names are written out so Tailwind can see them.
const BG = ["bg-blue-700", "bg-purple-700", "bg-red-700", "bg-emerald-700", "bg-amber-700", "bg-teal-700", "bg-pink-700"];
const TEXT = ["text-blue-700", "text-purple-700", "text-red-700", "text-emerald-700", "text-amber-700", "text-teal-700", "text-pink-700"];

function index(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) h = Math.imul(h ^ slug.charCodeAt(i), 16777619) >>> 0;
  return h % BG.length;
}

export const badgeBg = (slug: string) => BG[index(slug)];
export const badgeText = (slug: string) => TEXT[index(slug)];
