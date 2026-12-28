import { hasNonAscii, normalizeIdentifier } from '../utils'
import { CIN_LENGTH, validateCin } from './cin'
import { validateLlpin } from './llpin'
import { looksLikeLlpin } from './llpinFormat'
import {
  DEFAULT_MAX_BATCH_LINES,
  DEFAULT_MAX_INPUT_LENGTH,
  type BatchEntry,
  type BatchValidationOptions,
  type BatchValidationResult,
  type BatchValidationSummary,
  type IdentifierKind,
  type UnknownValidationResult,
  type ValidationIssue,
  type ValidationResult,
} from './types'

const CIN_LIKE_PREFIX_PATTERN = /^[LU]\d/
const WHITESPACE_PATTERN = /\s/
const LINE_SPLIT_PATTERN = /\r\n|\r|\n/

/**
 * Classifies a non-empty normalized line as CIN, LLPIN, or unrecognized.
 *
 * Intentionally avoids broad length heuristics (such as treating every string
 * of 12+ characters as a CIN) and never strips prefixes, labels, quotes, or
 * trailing punctuation.
 */
function detectIdentifierKind(normalized: string): IdentifierKind | null {
  if (looksLikeLlpin(normalized)) {
    return 'LLPIN'
  }

  // Exact 21-char input (with or without internal space/char issues) or
  // strings starting with L/U followed by digits (wrong-length CIN attempts)
  // that do not contain labels/punctuation prefixes.
  if (
    (normalized.length === CIN_LENGTH && !normalized.includes(':')) ||
    (CIN_LIKE_PREFIX_PATTERN.test(normalized) && !WHITESPACE_PATTERN.test(normalized))
  ) {
    return 'CIN'
  }

  return null
}

function buildUnknownResult(
  raw: string,
  normalized: string,
  maxInputLength: number,
): UnknownValidationResult {
  let issue: ValidationIssue

  if (raw.length > maxInputLength) {
    issue = {
      code: 'INPUT_TOO_LONG',
      message: `Input exceeds the maximum allowed length of ${maxInputLength} characters (received ${raw.length}).`,
      severity: 'error',
    }
  } else if (hasNonAscii(normalized)) {
    issue = {
      code: 'NON_ASCII_CHARACTERS',
      message:
        'Input contains non-ASCII characters (such as special letters, zero-width spaces, or en dashes), which are not permitted in CIN or LLPIN identifiers.',
      severity: 'error',
    }
  } else {
    issue = {
      code: 'UNRECOGNIZED_IDENTIFIER_FORMAT',
      message:
        'Input could not be recognized as a CIN (21 characters) or LLPIN (AAA-1234 / AAA1234). Labels, quotes, trailing punctuation, and surrounding text are not stripped automatically.',
      severity: 'error',
    }
  }

  return {
    input: raw,
    normalized: raw.length > maxInputLength ? '' : normalized,
    kind: null,
    isStructurallyValid: false,
    recognitionStatus: 'not_applicable',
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
 * - Handles CRLF, CR, and LF endings and empty lines cleanly.
 * - Flags duplicates ONLY among structurally valid identifiers after
 *   normalization (repeated invalid junk is never counted as a duplicate).
 * - Distinguishes structural validity, code recognition statuses, and overall
 *   validity in `summary`.
 * - Enforces configurable `maxInputLength` (per line) and `maxBatchLines`
 *   (throws `RangeError` if exceeded).
 */
export function validateBatch(
  input: string,
  options?: BatchValidationOptions,
): BatchValidationResult {
  const maxInputLength = options?.maxInputLength ?? DEFAULT_MAX_INPUT_LENGTH
  const maxBatchLines = options?.maxBatchLines ?? DEFAULT_MAX_BATCH_LINES

  const lines = input.length === 0 ? [] : input.split(LINE_SPLIT_PATTERN)
  if (lines.length > maxBatchLines) {
    throw new RangeError(
      `Batch exceeds the maximum allowed limit of ${maxBatchLines} lines (received ${lines.length}).`,
    )
  }

  const seenValidLines = new Map<string, number>()
  const entries: BatchEntry[] = []

  let nonEmptyLines = 0
  let emptyLines = 0
  let validCount = 0
  let invalidCount = 0
  let structurallyValidCount = 0
  let structurallyInvalidCount = 0
  let recognizedCount = 0
  let historicalCount = 0
  let provisionalCount = 0
  let unrecognizedCodeCount = 0
  let warningCount = 0
  let duplicateCount = 0
  let cinCount = 0
  let llpinCount = 0
  let unknownCount = 0

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index]
    const lineNumber = index + 1

    if (raw.length > maxInputLength) {
      nonEmptyLines += 1
      unknownCount += 1
      invalidCount += 1
      structurallyInvalidCount += 1
      entries.push({
        lineNumber,
        raw,
        isEmpty: false,
        isDuplicate: false,
        duplicateOfLine: null,
        result: buildUnknownResult(raw, '', maxInputLength),
      })
      continue
    }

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
      result = validateLlpin(raw, options)
      llpinCount += 1
    } else if (detectedKind === 'CIN') {
      result = validateCin(raw, options)
      cinCount += 1
    } else {
      result = buildUnknownResult(raw, normalized, maxInputLength)
      unknownCount += 1
    }

    if (result.isStructurallyValid) {
      structurallyValidCount += 1
      if (result.recognitionStatus === 'recognized') {
        recognizedCount += 1
      } else if (result.recognitionStatus === 'historical') {
        historicalCount += 1
      } else if (result.recognitionStatus === 'provisional') {
        provisionalCount += 1
      } else if (
        result.recognitionStatus === 'unconfirmed' ||
        result.recognitionStatus === 'unknown'
      ) {
        unrecognizedCodeCount += 1
      }
    } else {
      structurallyInvalidCount += 1
    }

    if (result.isValid) {
      validCount += 1
    } else {
      invalidCount += 1
    }

    if (result.warnings.length > 0) {
      warningCount += 1
    }

    // Track duplicates ONLY for structurally valid identifiers.
    let isDuplicate = false
    let duplicateOfLine: number | null = null
    if (result.isStructurallyValid) {
      const firstLine = seenValidLines.get(result.normalized)
      if (firstLine !== undefined) {
        isDuplicate = true
        duplicateOfLine = firstLine
        duplicateCount += 1
      } else {
        seenValidLines.set(result.normalized, lineNumber)
      }
    }

    entries.push({
      lineNumber,
      raw,
      isEmpty: false,
      isDuplicate,
      duplicateOfLine,
      result,
    })
  }

  const summary: BatchValidationSummary = {
    totalLines: lines.length,
    nonEmptyLines,
    emptyLines,
    validCount,
    invalidCount,
    structurallyValidCount,
    structurallyInvalidCount,
    recognizedCount,
    historicalCount,
    provisionalCount,
    unrecognizedCodeCount,
    warningCount,
    duplicateCount,
    cinCount,
    llpinCount,
    unknownCount,
  }

  return { entries, summary }
}
