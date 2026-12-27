/**
 * First sentence of a short blurb, for tight spaces like cards. Very short
 * openings are skipped over, so "St. Patrick's..." is not cut at "St."
 */
export function firstSentence(text: string, minLength = 20): string {
  const trimmed = text.trim();
  for (const match of trimmed.matchAll(/[.!?](?=\s+["'(]?[A-Z0-9])/g)) {
    const end = match.index + 1;
    if (end >= minLength) return trimmed.slice(0, end);
  }
  return trimmed;
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** Plain text from a snippet of HTML: tags dropped, entities decoded, spaces tidied. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
      const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
    })
    .replace(/\s+/g, " ")
    .trim();
}
