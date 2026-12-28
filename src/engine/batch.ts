import { normalizeIdentifier } from '../utils'
import { validateCin } from './cin'
import { validateLlpin } from './llpin'
import type {
  BatchEntry,
  BatchValidationOptions,
  BatchValidationResult,
  BatchValidationSummary,
  IdentifierKind,
  UnknownValidationResult,
  ValidationResult,
} from './types'

const LLPIN_STRICT_PATTERN = /^[A-Z]{3}-?\d{4}$/
const LLPIN_LIKE_PATTERN = /^[A-Z]{3}[\s-]+\d+$/
const LLPIN_HYPHEN_CANDIDATE_PATTERN = /^[A-Z]{2,4}-\d{1,5}$/
const CIN_LIKE_PREFIX_PATTERN = /^[LU]\d/
const LINE_SPLIT_PATTERN = /\r\n|\r|\n/

/**
 * Classifies a non-empty normalized line as CIN, LLPIN, or unrecognized
 * using lightweight structural heuristics so mixed batches route cleanly
 * to the appropriate validator.
 */
function detectIdentifierKind(normalized: string): IdentifierKind | null {
  if (
    LLPIN_STRICT_PATTERN.test(normalized) ||
    LLPIN_LIKE_PATTERN.test(normalized) ||
    LLPIN_HYPHEN_CANDIDATE_PATTERN.test(normalized)
  ) {
    return 'LLPIN'
  }

  if (
    normalized.length === 21 ||
    normalized.length >= 12 ||
    CIN_LIKE_PREFIX_PATTERN.test(normalized)
  ) {
    return 'CIN'
  }

  return null
}

function buildUnknownResult(raw: string, normalized: string): UnknownValidationResult {
  const issue = {
    code: 'UNRECOGNIZED_IDENTIFIER_FORMAT',
    message:
      'Input could not be recognized as a CIN (21 characters) or LLPIN (AAA-1234 / AAA1234).',
    severity: 'error' as const,
  }

  return {
    input: raw,
    normalized,
    kind: null,
    isValid: false,
    verificationStatus: 'not_performed',
    errors: [issue],
    warnings: [],
    issues: [issue],
    segments: [],
    metadata: null,
  }
}

/**
 * Validates a multiline batch containing mixed CIN and LLPIN entries.
 *
 * Guarantees:
 * - Preserves exact original line text and 1-based line numbers.
 * - Handles CRLF, CR, and LF line endings as well as empty lines.
 * - Identifies duplicates after normalization (so `aaa1234` and `AAA-1234`
 *   are detected as duplicates).
 * - Runs in linear time O(n) with a Map for duplicate tracking so large
 *   lists and very long lines do not stall or crash.
 */
export function validateBatch(
  input: string,
  options?: BatchValidationOptions,
): BatchValidationResult {
  const lines = input.length === 0 ? [] : input.split(LINE_SPLIT_PATTERN)
  const seenLines = new Map<string, number>()
  const entries: BatchEntry[] = []

  let nonEmptyLines = 0
  let emptyLines = 0
  let validCount = 0
  let invalidCount = 0
  let warningCount = 0
  let duplicateCount = 0
  let cinCount = 0
  let llpinCount = 0
  let unknownCount = 0

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index]
    const lineNumber = index + 1
    const normalized = normalizeIdentifier(raw)

    if (normalized.length === 0) {
      emptyLines += 1
      entries.push({
        lineNumber,
        raw,
        isEmpty: true,
        isDuplicate: false,
        duplicateOfLine: null,
        result: null,
      })
      continue
    }

    nonEmptyLines += 1

    const detectedKind = detectIdentifierKind(normalized)
    let result: ValidationResult

    if (detectedKind === 'LLPIN') {
      result = validateLlpin(raw)
      llpinCount += 1
    } else if (detectedKind === 'CIN') {
      result = validateCin(raw, options)
      cinCount += 1
    } else {
      result = buildUnknownResult(raw, normalized)
      unknownCount += 1
    }

    if (result.isValid) {
      validCount += 1
    } else {
      invalidCount += 1
    }

    if (result.warnings.length > 0) {
      warningCount += 1
    }

    const firstLine = seenLines.get(result.normalized)
    const isDuplicate = firstLine !== undefined
    if (isDuplicate) {
      duplicateCount += 1
    } else {
      seenLines.set(result.normalized, lineNumber)
    }

    entries.push({
      lineNumber,
      raw,
      isEmpty: false,
      isDuplicate,
      duplicateOfLine: firstLine ?? null,
      result,
    })
  }

  const summary: BatchValidationSummary = {
    totalLines: lines.length,
    nonEmptyLines,
    emptyLines,
    validCount,
    invalidCount,
    warningCount,
    duplicateCount,
    cinCount,
    llpinCount,
    unknownCount,
  }

  return { entries, summary }
}
