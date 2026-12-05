import { isCrisisSentence } from "@/lib/crisis";

const WORD = /^[a-z][a-z'-]{0,40}$/;
const CARD_NAME = /^[\p{L}][\p{L} .'-]{1,79}$/u;

export function filedLine(word: string, name: string) {
  return `Word: ${word}. Name on the card: ${name}.`;
}

export function parseMoodWord(raw: string) {
  const word = raw.trim().toLowerCase();
  if (!WORD.test(word)) return null;
  if (word.includes(" ") || isCrisisSentence(word)) return null;
  return word;
}

export function parseCardName(raw: string) {
  const name = raw.trim().replace(/\s+/g, " ");
  if (!CARD_NAME.test(name)) return null;
  if (name.includes("@") || isCrisisSentence(name)) return null;
  return name;
}
