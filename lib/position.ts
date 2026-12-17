/** Where an editor wants a story on the home page. Stored as the two flags `headline` and `featured`. */
export type Position = "headline" | "featured" | "none";

export const POSITIONS: { value: Position; label: string; hint: string }[] = [
  { value: "none", label: "Biasa", hint: "Masuk daftar terbaru dan blok kategorinya, bergeser seiring berita baru." },
  { value: "headline", label: "Berita utama", hint: "Paling atas di beranda sampai ada berita utama lain." },
  { value: "featured", label: "Berita pilihan", hint: "Masuk kotak Pilihan di beranda." },
];

export const positionOf = (a: { headline?: boolean; featured?: boolean }): Position =>
  a.headline ? "headline" : a.featured ? "featured" : "none";

export const positionFlags = (p: Position) => ({ headline: p === "headline", featured: p === "featured" });
