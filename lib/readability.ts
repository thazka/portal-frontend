import type { DocNode } from "@/types/api.types";

/** Longer than this and a reader on a phone starts to lose the thread. */
export const LONG_SENTENCE_WORDS = 25;
export const LONG_PARAGRAPH_WORDS = 80;
const MIN_WORDS = 30; // too little text to judge

export interface Readability {
  level: "Mudah" | "Sedang" | "Sulit";
  wordsPerSentence: number;
  longSentences: number;
  longParagraphs: number;
}

const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const textOf = (node: DocNode): string => node.text ?? (node.content ?? []).map(textOf).join("");

/** The text of every paragraph, wherever it sits (lists and quotes hold paragraphs too). */
function paragraphs(node: DocNode, out: string[] = []): string[] {
  if (node.type === "paragraph") out.push(textOf(node));
  else node.content?.forEach((child) => paragraphs(child, out));
  return out;
}

/** A rough measure from sentence and paragraph length; it says nothing about word choice. */
export function readability(doc: DocNode): Readability | null {
  const blocks = paragraphs(doc);
  const sentences = blocks.flatMap((p) => p.split(/(?<=[.!?]["”']?)\s+/)).map(wordCount).filter(Boolean);
  const words = sentences.reduce((sum, n) => sum + n, 0);
  if (words < MIN_WORDS) return null;
  const wordsPerSentence = Math.round(words / sentences.length);
  return {
    level: wordsPerSentence <= 15 ? "Mudah" : wordsPerSentence <= 20 ? "Sedang" : "Sulit",
    wordsPerSentence,
    longSentences: sentences.filter((n) => n > LONG_SENTENCE_WORDS).length,
    longParagraphs: blocks.filter((p) => wordCount(p) > LONG_PARAGRAPH_WORDS).length,
  };
}
