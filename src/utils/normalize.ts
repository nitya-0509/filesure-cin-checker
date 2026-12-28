/**
 * Performs neutral identifier normalization (trim and uppercase).
 * Does not strip internal whitespace or punctuation so downstream validation
 * rules can explicitly inspect and report unexpected characters.
 */
export function normalizeIdentifier(raw: string): string {
  return raw.trim().toUpperCase()
}
