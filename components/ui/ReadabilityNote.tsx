import { LONG_PARAGRAPH_WORDS, LONG_SENTENCE_WORDS, readability } from "@/lib/readability";
import { toDoc } from "@/lib/doc";
import type { ArticleBodyData } from "@/types/api.types";

const TONE = { Mudah: "text-emerald-700", Sedang: "text-amber-700", Sulit: "text-red-700" };

/** How easy the text is to read, with what to shorten. Shows nothing for very short text. */
export function ReadabilityNote({ body }: { body: ArticleBodyData | undefined }) {
  const result = body && readability(toDoc(body));
  if (!result) return null;
  const { level, wordsPerSentence, longSentences, longParagraphs } = result;
  return (
    <p className="text-xs leading-5 text-slate-500">
      Keterbacaan: <strong className={TONE[level]}>{level}</strong>, rata-rata {wordsPerSentence} kata per kalimat.
      {longSentences > 0 && ` ${longSentences} kalimat lebih dari ${LONG_SENTENCE_WORDS} kata.`}
      {longParagraphs > 0 && ` ${longParagraphs} paragraf lebih dari ${LONG_PARAGRAPH_WORDS} kata.`}
    </p>
  );
}
