import { hasNonAscii, normalizeIdentifier } from '../utils'
import { parseStrictLlpin } from './llpinFormat'
import {
  DEFAULT_MAX_INPUT_LENGTH,
  type IdentifierSegment,
  type LlpinMetadata,
  type LlpinValidationResult,
  type ValidationInputOptions,
  type ValidationIssue,
} from './types'

const WHITESPACE_PATTERN = /\s/
const ALLOWED_LLPIN_CHARS_PATTERN = /[^A-Z0-9-]/

/**
 * Performs structural validation of an Indian Limited Liability Partnership
 * Identification Number (LLPIN).
 *
 * Rules:
 * - Accepts conventional hyphenated (`AAA-1234`) and unhyphenated (`AAA1234`) forms.
 * - Normalizes surrounding standard whitespace and ASCII lowercase only.
 * - Rejects non-ASCII characters (e.g. `ſ`, zero-width spaces, en dashes),
 *   internal whitespace, quotes, and trailing punctuation without silently stripping them.
 * - Does NOT reject serial `0000` without authoritative MCA evidence (emits a warning instead).
 * - Does NOT invent metadata that LLPIN does not encode (e.g., state, year, NIC).
 * - Returns canonical display format `AAA-1234` in `normalized` and `metadata.canonicalFormat`.
 *
 * NOTE: `verificationStatus` is always `'not_performed'` (no live MCA check).
 */
export function validateLlpin(
  input: string,
  options?: ValidationInputOptions,
): LlpinValidationResult {
  const maxInputLength = options?.maxInputLength ?? DEFAULT_MAX_INPUT_LENGTH
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []

  const finalize = (
    normalized: string,
    isStructurallyValid: boolean,
    metadata: LlpinMetadata | null,
    segments: readonly IdentifierSegment[],
  ): LlpinValidationResult => ({
    input,
    normalized,
    kind: 'LLPIN',
    isStructurallyValid,
    recognitionStatus: 'not_applicable',
    isValid: isStructurallyValid && errors.length === 0,
    verificationStatus: 'not_performed',
    errors,
    warnings,
    issues: [...errors, ...warnings],
    segments,
    metadata,
  })

  if (input.length > maxInputLength) {
    errors.push({
      code: 'INPUT_TOO_LONG',
      message: `Input exceeds the maximum allowed length of ${maxInputLength} characters (received ${input.length}).`,
      severity: 'error',
    })
    return finalize('', false, null, [])
  }

  const trimmedUpper = normalizeIdentifier(input)
  if (trimmedUpper.length === 0) {
    errors.push({
      code: 'EMPTY_INPUT',
      message: 'LLPIN input is empty.',
      severity: 'error',
    })
    return finalize(trimmedUpper, false, null, [])
  }

  if (hasNonAscii(trimmedUpper)) {
    errors.push({
      code: 'NON_ASCII_CHARACTERS',
      message:
        'LLPIN must contain only ASCII letters (A-Z), digits (0-9), and an optional hyphen; non-ASCII characters are not allowed.',
      severity: 'error',
    })
    return finalize(trimmedUpper, false, null, [])
  }

  if (WHITESPACE_PATTERN.test(trimmedUpper)) {
    errors.push({
      code: 'INTERNAL_WHITESPACE',
      message: 'LLPIN must not contain internal whitespace.',
      severity: 'error',
    })
    return finalize(trimmedUpper, false, null, [])
  }

  if (ALLOWED_LLPIN_CHARS_PATTERN.test(trimmedUpper)) {
    errors.push({
      code: 'INVALID_CHARACTERS',
      message:
        'LLPIN must contain only ASCII letters (A-Z), digits (0-9), and an optional hyphen.',
      severity: 'error',
    })
  }

  const parsed = parseStrictLlpin(trimmedUpper)
  if (!parsed) {
    if (trimmedUpper.includes('--')) {
      errors.push({
        code: 'INVALID_LLPIN_FORMAT',
        message: 'LLPIN must not contain consecutive hyphens (expected AAA-1234 or AAA1234).',
        severity: 'error',
      })
    } else {
      const compactLength = trimmedUpper.replace(/-/g, '').length
      if (compactLength !== 7 || trimmedUpper.length > 8) {
        errors.push({
          code: 'INVALID_LENGTH',
          message:
            'LLPIN must have 3 letters followed by 4 digits (e.g., AAA-1234 or AAA1234).',
          severity: 'error',
        })
      } else if (errors.length === 0) {
        errors.push({
          code: 'INVALID_LLPIN_FORMAT',
          message: 'LLPIN must match the format AAA-1234 or AAA1234.',
          severity: 'error',
        })
      }
    }
    return finalize(trimmedUpper, false, null, [])
  }

  // Do not reject serial 0000 without authoritative MCA prohibition.
  if (parsed.serialNumber === '0000') {
    warnings.push({
      code: 'ZERO_SERIAL_NUMBER',
      message:
        'LLPIN serial "0000" is structurally permitted because no authoritative MCA rule prohibiting it is confirmed here; verify against official MCA records.',
      severity: 'warning',
      segment: 'serialNumber',
    })
  }

  const metadata: LlpinMetadata = {
    prefix: parsed.prefix,
    serialNumber: parsed.serialNumber,
    canonicalFormat: parsed.canonicalFormat,
    hadHyphen: parsed.hadHyphen,
  }

  const segments: readonly IdentifierSegment[] = parsed.hadHyphen
    ? [
        { key: 'prefix', label: 'Alphabetical Prefix', raw: parsed.prefix, start: 0, end: 3 },
        { key: 'separator', label: 'Separator', raw: '-', start: 3, end: 4 },
        {
          key: 'serialNumber',
          label: 'Serial Number',
          raw: parsed.serialNumber,
          start: 4,
          end: 8,
        },
      ]
    : [
        { key: 'prefix', label: 'Alphabetical Prefix', raw: parsed.prefix, start: 0, end: 3 },
        {
          key: 'serialNumber',
          label: 'Serial Number',
          raw: parsed.serialNumber,
          start: 3,
          end: 7,
        },
      ]

  return finalize(parsed.canonicalFormat, true, metadata, segments)
}
