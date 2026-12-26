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
