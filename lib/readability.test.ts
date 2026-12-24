import assert from "node:assert/strict";
import { test } from "node:test";
import { readability } from "./readability.ts";

const paragraph = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const doc = (...content: ReturnType<typeof paragraph>[]) => ({ type: "doc", content });
const sentence = (words: number) => `${Array(words).fill("kata").join(" ")}.`;

test("short sentences read easily, long ones are counted", () => {
  assert.equal(readability(doc(paragraph(`${sentence(10)} ${sentence(10)} ${sentence(10)}`)))?.level, "Mudah");
  assert.deepEqual(readability(doc(paragraph(sentence(90)))), { level: "Sulit", wordsPerSentence: 90, longSentences: 1, longParagraphs: 1 });
});

test("too little text is not judged, and a number's dot does not end a sentence", () => {
  assert.equal(readability(doc(paragraph("Harga naik."))), null);
  assert.equal(readability(doc(paragraph(`Harga Rp60.000 ${sentence(30)}`)))?.wordsPerSentence, 32);
});
