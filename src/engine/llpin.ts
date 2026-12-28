import { normalizeIdentifier } from '../utils'
import type {
  IdentifierSegment,
  LlpinMetadata,
  LlpinValidationResult,
  ValidationIssue,
} from './types'

const WHITESPACE_PATTERN = /\s/
const ALLOWED_LLPIN_CHARS_PATTERN = /[^A-Z0-9-]/
const LLPIN_PATTERN = /^([A-Z]{3})(-?)(\d{4})$/

/**
 * Performs structural validation of an Indian Limited Liability Partnership
 * Identification Number (LLPIN).
 *
 * Rules:
 * - Accepts conventional hyphenated (`AAA-1234`) and unhyphenated (`AAA1234`) forms.
 * - Normalizes surrounding whitespace and letter casing, rejecting internal whitespace.
 * - Does NOT reject serial `0000` without authoritative MCA evidence (emits a warning instead).
 * - Does NOT invent metadata that LLPIN does not encode (e.g., state, year, NIC).
 * - Returns canonical display format `AAA-1234` in `normalized` and `metadata.canonicalFormat`.
 *
 * NOTE: A structurally valid result does NOT confirm live MCA registration.
 * `verificationStatus` is always `'not_performed'`.
 */
export function validateLlpin(input: string): LlpinValidationResult {
  const trimmedUpper = normalizeIdentifier(input)
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []

  const finalize = (
    normalized: string,
    metadata: LlpinMetadata | null,
    segments: readonly IdentifierSegment[],
  ): LlpinValidationResult => ({
    input,
    normalized,
    kind: 'LLPIN',
    isValid: errors.length === 0,
    verificationStatus: 'not_performed',
    errors,
    warnings,
    issues: [...errors, ...warnings],
    segments,
    metadata,
  })

  if (trimmedUpper.length === 0) {
    errors.push({
      code: 'EMPTY_INPUT',
      message: 'LLPIN input is empty.',
      severity: 'error',
    })
    return finalize(trimmedUpper, null, [])
  }

  if (WHITESPACE_PATTERN.test(trimmedUpper)) {
    errors.push({
      code: 'INTERNAL_WHITESPACE',
      message: 'LLPIN must not contain internal whitespace.',
      severity: 'error',
    })
    return finalize(trimmedUpper, null, [])
  }

  if (ALLOWED_LLPIN_CHARS_PATTERN.test(trimmedUpper)) {
    errors.push({
      code: 'INVALID_CHARACTERS',
      message: 'LLPIN must contain only ASCII letters (A-Z), digits (0-9), and an optional hyphen.',
      severity: 'error',
    })
  }

  const match = LLPIN_PATTERN.exec(trimmedUpper)
  if (!match) {
    const compactLength = trimmedUpper.replace(/-/g, '').length
    if (compactLength !== 7 || trimmedUpper.length > 8) {
      errors.push({
        code: 'INVALID_LENGTH',
        message: 'LLPIN must have 3 letters followed by 4 digits (e.g., AAA-1234 or AAA1234).',
        severity: 'error',
      })
    } else if (errors.length === 0) {
      errors.push({
        code: 'INVALID_LLPIN_FORMAT',
        message: 'LLPIN must match the format AAA-1234 or AAA1234.',
        severity: 'error',
      })
    }
    return finalize(trimmedUpper, null, [])
  }

  const prefix = match[1]
  const hadHyphen = match[2] === '-'
  const serialNumber = match[3]
  const canonicalFormat = `${prefix}-${serialNumber}`

  // Do not reject serial 0000 without authoritative MCA prohibition.
  if (serialNumber === '0000') {
    warnings.push({
      code: 'ZERO_SERIAL_NUMBER',
      message:
        'LLPIN serial "0000" is structurally permitted because no authoritative MCA rule prohibiting it is confirmed here; verify against official MCA records.',
      severity: 'warning',
      segment: 'serialNumber',
    })
  }

  const metadata: LlpinMetadata = {
    prefix,
    serialNumber,
    canonicalFormat,
    hadHyphen,
  }

  const segments: readonly IdentifierSegment[] = hadHyphen
    ? [
        { key: 'prefix', label: 'Alphabetical Prefix', raw: prefix, start: 0, end: 3 },
        { key: 'separator', label: 'Separator', raw: '-', start: 3, end: 4 },
        { key: 'serialNumber', label: 'Serial Number', raw: serialNumber, start: 4, end: 8 },
      ]
    : [
        { key: 'prefix', label: 'Alphabetical Prefix', raw: prefix, start: 0, end: 3 },
        { key: 'serialNumber', label: 'Serial Number', raw: serialNumber, start: 3, end: 7 },
      ]

  return finalize(canonicalFormat, metadata, segments)
}
