export const SUPPORT_LINES = [
  "You matter.",
  "Contact local emergency services.",
  "US 988.",
] as const;

const REFUSED_PHRASES = ["kill myself", "suicide", "want to die", "end my life"] as const;

export function foldText(value: string) {
  return value
    .toLowerCase()
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCrisisSentence(value: string) {
  const folded = foldText(value);
  if (!folded) return false;
  return REFUSED_PHRASES.some((phrase) => folded.includes(phrase));
}

export function publicSentence(value: string) {
  const text = value.trim();
  if (!text || isCrisisSentence(text)) return "";
  return text;
}
