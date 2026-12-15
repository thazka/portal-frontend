import type { ArticleBodyData, Block, DocNode } from "@/types/api.types";

/** Accepts a document or a legacy block list and always returns a document. */
export function toDoc(body: ArticleBodyData | null | undefined): DocNode {
  if (!body) return { type: "doc", content: [] };
  if (Array.isArray(body)) {
    return {
      type: "doc",
      content: (body as Block[]).map((b) =>
        b.type === "heading"
          ? { type: "heading", attrs: { level: 2 }, content: b.text ? [{ type: "text", text: b.text }] : [] }
          : { type: "paragraph", content: b.text ? [{ type: "text", text: b.text }] : [] },
      ),
    };
  }
  return body;
}

/** All visible text of a document, blocks separated by a space. */
export function plainText(body: ArticleBodyData | null | undefined): string {
  const out: string[] = [];
  const walk = (n: DocNode) => {
    if (n.text) out.push(n.text);
    n.content?.forEach(walk);
    if (n.type !== "text" && n.type !== "doc") out.push(" ");
  };
  walk(toDoc(body));
  return out.join("").replace(/\s+/g, " ").trim();
}

/** The 11-character YouTube video id of a watch/embed/short URL, or null. */
export function youtubeId(src: unknown): string | null {
  if (typeof src !== "string") return null;
  const m = src.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/);
  return m ? m[1] : null;
}

/** Only these link schemes are rendered as links; the API already filters, this is the second lock. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  const h = href.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(h)) return h;
  if (h.startsWith("/") && !h.startsWith("//") && !h.includes("\\")) return h;
  if (h.startsWith("#")) return h;
  return null;
}
