export type DetectedLanguage =
  | "english"
  | "hindi"
  | "hinglish"
  | "kannada"
  | "tamil"
  | "telugu"
  | "marathi"
  | "bengali"
  | "mixed";

const HINGLISH_MARKERS =
  /\b(?:aapka|turant|abhi|bhejo|batao|daalo|dalo|band ho jayega|khata|karaye|kare|raat|paise|jaldi|kijiye)\b/i;

export function detectLanguage(text: string): DetectedLanguage {
  const scripts: DetectedLanguage[] = [];

  if (/[\u0900-\u097F]/.test(text)) {
    // Devanagari: Hindi or Marathi (basic heuristic)
    scripts.push(/\b(?:आहे|नाही|तुमचे|खाते)\b/.test(text) ? "marathi" : "hindi");
  }
  if (/[\u0C80-\u0CFF]/.test(text)) scripts.push("kannada");
  if (/[\u0B80-\u0BFF]/.test(text)) scripts.push("tamil");
  if (/[\u0C00-\u0C7F]/.test(text)) scripts.push("telugu");
  if (/[\u0980-\u09FF]/.test(text)) scripts.push("bengali");

  if (scripts.length > 1) return "mixed";
  if (scripts.length === 1) {
    return /[a-zA-Z]{3,}/.test(text) ? "mixed" : scripts[0];
  }

  if (HINGLISH_MARKERS.test(text)) return "hinglish";
  return "english";
}
