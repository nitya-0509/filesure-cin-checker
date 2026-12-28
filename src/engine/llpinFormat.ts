/**
 * Shared LLPIN format patterns and parser helpers used by both `llpin.ts`
 * and `batch.ts` to keep format detection in a single source of truth.
 */

export const LLPIN_STRICT_PATTERN = /^([A-Z]{3})(-?)(\d{4})$/
export const LLPIN_LIKE_PATTERN = /^[A-Z]{3}[\s-]+\d+$/
export const LLPIN_HYPHEN_CANDIDATE_PATTERN = /^[A-Z]{2,4}-\d{1,5}$/
export const LLPIN_MULTIPLE_HYPHEN_CANDIDATE_PATTERN = /^[A-Z]{3}-{2,}\d{4}$/

export interface ParsedLlpin {
  readonly prefix: string
  readonly hadHyphen: boolean
  readonly serialNumber: string
  readonly canonicalFormat: string
}

/**
 * Parses a strictly normalized uppercase LLPIN candidate (`AAA-1234` or `AAA1234`).
 */
export function parseStrictLlpin(value: string): ParsedLlpin | null {
  const match = LLPIN_STRICT_PATTERN.exec(value)
  if (!match) {
    return null
  }

  const prefix = match[1]
  const hadHyphen = match[2] === '-'
  const serialNumber = match[3]

  return {
    prefix,
    hadHyphen,
    serialNumber,
    canonicalFormat: `${prefix}-${serialNumber}`,
  }
}

/**
 * Returns true if the normalized input resembles an LLPIN attempt
 * (strict, internal space/hyphen, wrong length with hyphen, or double hyphen),
 * without silently stripping labels, quotes, or trailing punctuation.
 */
export function looksLikeLlpin(normalized: string): boolean {
  return (
    LLPIN_STRICT_PATTERN.test(normalized) ||
    LLPIN_LIKE_PATTERN.test(normalized) ||
    LLPIN_HYPHEN_CANDIDATE_PATTERN.test(normalized) ||
    LLPIN_MULTIPLE_HYPHEN_CANDIDATE_PATTERN.test(normalized)
  )
}
