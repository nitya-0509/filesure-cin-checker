const ASCII_LOWERCASE_PATTERN = /[a-z]/g
const NON_ASCII_PATTERN = /[^\x20-\x7E\t\r\n]/
const STRICT_NON_ASCII_PATTERN = /[^\x00-\x7F]/ // eslint-disable-line no-control-regex

/**
 * Converts only ASCII lowercase letters (`a`-`z`) to uppercase (`A`-`Z`).
 * Avoids Unicode case-folding traps such as Latin small letter long s (`ſ`)
 * folding into ASCII `S` under `String.prototype.toUpperCase()`.
 */
export function toAsciiUpperCase(value: string): string {
  return value.replace(ASCII_LOWERCASE_PATTERN, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 32),
  )
}

/**
 * Performs neutral identifier normalization:
 * - Trims surrounding standard whitespace (spaces, tabs, newlines).
 * - Uppercases ONLY ASCII lowercase letters (`a`-`z`).
 * - Preserves internal whitespace, punctuation, zero-width characters, and
 *   non-ASCII letters so downstream validators explicitly reject them.
 */
export function normalizeIdentifier(raw: string): string {
  return toAsciiUpperCase(raw.trim())
}

/**
 * Returns true if the string contains any non-ASCII code unit (> U+007F),
 * including characters like `ſ` (U+017F), `ı` (U+0131), `K` (U+212A),
 * en dashes (`–`), curly quotes, and zero-width spaces (`\u200B`).
 */
export function hasNonAscii(value: string): boolean {
  return STRICT_NON_ASCII_PATTERN.test(value)
}

/**
 * Returns true if the string contains non-ASCII or non-printable ASCII
 * control characters (excluding tab, CR, and LF).
 */
export function hasNonPrintableOrNonAscii(value: string): boolean {
  return NON_ASCII_PATTERN.test(value)
}
