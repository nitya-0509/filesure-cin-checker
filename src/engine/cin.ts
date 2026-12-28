import {
  lookupClassificationCode,
  lookupListingStatus,
  lookupStateCode,
  type LookupEntry,
  type LookupStatus,
} from '../data'
import { hasNonAscii, normalizeIdentifier } from '../utils'
import {
  DEFAULT_MAX_INPUT_LENGTH,
  type CinMetadata,
  type CinValidationOptions,
  type CinValidationResult,
  type IdentifierSegment,
  type RecognitionStatus,
  type ValidationIssue,
} from './types'

export const CIN_LENGTH = 21

/**
 * Threshold used ONLY to emit an informational warning for unusually early
 * incorporation years. It is NOT enforced as an official MCA minimum year.
 */
const EARLY_YEAR_WARNING_THRESHOLD = 1850

const ASCII_ALPHANUMERIC_PATTERN = /[^A-Z0-9]/
const WHITESPACE_PATTERN = /\s/
const NIC_PATTERN = /^\d{5}$/
const STATE_FORMAT_PATTERN = /^[A-Z]{2}$/
const YEAR_PATTERN = /^\d{4}$/
const COMPANY_TYPE_FORMAT_PATTERN = /^[A-Z]{3}$/
const REGISTRATION_NUMBER_PATTERN = /^\d{6}$/

const RECOGNITION_SEVERITY_ORDER: Readonly<Record<RecognitionStatus, number>> = {
  not_applicable: 0,
  recognized: 1,
  historical: 2,
  provisional: 3,
  unconfirmed: 4,
  unknown: 5,
}

function mapLookupStatusToRecognition(
  status: LookupStatus | 'unknown',
): RecognitionStatus {
  if (status === 'verified') {
    return 'recognized'
  }
  return status
}

function worstRecognitionStatus(
  statuses: readonly RecognitionStatus[],
): RecognitionStatus {
  let worst: RecognitionStatus = 'recognized'
  for (const status of statuses) {
    if (RECOGNITION_SEVERITY_ORDER[status] > RECOGNITION_SEVERITY_ORDER[worst]) {
      worst = status
    }
  }
  return worst
}

function resolveReferenceYear(
  options: CinValidationOptions | undefined,
  errors: ValidationIssue[],
): number | null {
  if (options?.referenceYear === undefined) {
    return new Date().getFullYear()
  }

  const candidate = options.referenceYear
  if (!Number.isInteger(candidate) || candidate < 1 || candidate > 9999) {
    errors.push({
      code: 'INVALID_REFERENCE_YEAR',
      message: `Invalid reference year "${String(candidate)}". Expected an integer between 1 and 9999.`,
      severity: 'error',
      segment: 'incorporationYear',
    })
    return null
  }

  return candidate
}

function validateListingStatusSegment(
  raw: string,
  errors: ValidationIssue[],
): { entry: LookupEntry | null; recognition: RecognitionStatus } {
  const entry = lookupListingStatus(raw)
  if (!entry) {
    errors.push({
      code: 'INVALID_LISTING_STATUS',
      message: `Invalid listing status prefix "${raw}". Expected "L" (Listed) or "U" (Unlisted).`,
      severity: 'error',
      segment: 'listingStatus',
    })
    return { entry: null, recognition: 'unknown' }
  }
  return { entry, recognition: 'recognized' }
}

function validateNicSegment(
  raw: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
): void {
  if (!NIC_PATTERN.test(raw)) {
    errors.push({
      code: 'INVALID_NIC_CODE',
      message: `Invalid NIC industry code "${raw}". Expected 5 numeric digits.`,
      severity: 'error',
      segment: 'nicCode',
    })
    return
  }

  if (raw === '00000') {
    warnings.push({
      code: 'ZERO_NIC_CODE',
      message:
        'NIC code "00000" is structurally numeric but warrants verification against official NIC classifications.',
      severity: 'warning',
      segment: 'nicCode',
    })
  }
}

function validateLookupCodeSegment(
  raw: string,
  segment: 'stateCode' | 'companyType',
  formatPattern: RegExp,
  label: string,
  entry: LookupEntry | null,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
): LookupStatus | 'unknown' {
  const isState = segment === 'stateCode'

  if (!formatPattern.test(raw)) {
    errors.push({
      code: isState ? 'INVALID_JURISDICTION_FORMAT' : 'INVALID_CLASSIFICATION_FORMAT',
      message: `Invalid ${label} format "${raw}". Expected ${isState ? '2' : '3'} ASCII letters.`,
      severity: 'error',
      segment,
    })
    return 'unknown'
  }

  if (!entry) {
    warnings.push({
      code: isState ? 'UNKNOWN_JURISDICTION_CODE' : 'UNKNOWN_CLASSIFICATION_CODE',
      message: `Unknown ${label} "${raw}". Format is valid, but the code is not present in local lookup tables.`,
      severity: 'warning',
      segment,
    })
    return 'unknown'
  }

  const successorHint = entry.successorCode
    ? ` Standard/current code is typically "${entry.successorCode}".`
    : ''
  const notesSuffix = entry.notes ? ` ${entry.notes}` : ''

  if (entry.status === 'historical') {
    warnings.push({
      code: isState ? 'HISTORICAL_JURISDICTION_CODE' : 'HISTORICAL_CLASSIFICATION_CODE',
      message: `${label[0].toUpperCase()}${label.slice(1)} "${raw}" (${entry.label}) is historical or sub-jurisdictional.${successorHint}${notesSuffix}`,
      severity: 'warning',
      segment,
    })
  } else if (entry.status === 'provisional') {
    warnings.push({
      code: isState ? 'PROVISIONAL_JURISDICTION_CODE' : 'PROVISIONAL_CLASSIFICATION_CODE',
      message: `${label[0].toUpperCase()}${label.slice(1)} "${raw}" (${entry.label}) is provisionally recognized from third-party evidence only.${successorHint}${notesSuffix}`,
      severity: 'warning',
      segment,
    })
  } else if (entry.status === 'unconfirmed') {
    warnings.push({
      code: isState ? 'UNCONFIRMED_JURISDICTION_CODE' : 'UNCONFIRMED_CLASSIFICATION_CODE',
      message: `${label[0].toUpperCase()}${label.slice(1)} "${raw}" (${entry.label}) is unconfirmed and not recognized as an official CIN code.${successorHint}${notesSuffix}`,
      severity: 'warning',
      segment,
    })
  }

  return entry.status
}

function validateIncorporationYearSegment(
  raw: string,
  referenceYear: number | null,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
): number | null {
  if (!YEAR_PATTERN.test(raw)) {
    errors.push({
      code: 'INVALID_INCORPORATION_YEAR',
      message: `Invalid incorporation year "${raw}". Expected 4 numeric digits.`,
      severity: 'error',
      segment: 'incorporationYear',
    })
    return null
  }

  const parsedYear = Number.parseInt(raw, 10)
  if (parsedYear === 0) {
    errors.push({
      code: 'INVALID_INCORPORATION_YEAR',
      message: 'Incorporation year "0000" is not a valid calendar year.',
      severity: 'error',
      segment: 'incorporationYear',
    })
    return parsedYear
  }

  if (referenceYear !== null && parsedYear > referenceYear) {
    errors.push({
      code: 'FUTURE_INCORPORATION_YEAR',
      message: `Incorporation year "${raw}" is in the future (reference year: ${referenceYear}).`,
      severity: 'error',
      segment: 'incorporationYear',
    })
  } else if (parsedYear < EARLY_YEAR_WARNING_THRESHOLD) {
    // Do NOT reject pre-1850 years: 1850 is not enforced as an official MCA minimum.
    warnings.push({
      code: 'EARLY_INCORPORATION_YEAR',
      message: `Incorporation year "${raw}" is unusually early; verify manually against official MCA records.`,
      severity: 'warning',
      segment: 'incorporationYear',
    })
  }

  return parsedYear
}

function validateRegistrationNumberSegment(
  raw: string,
  errors: ValidationIssue[],
): void {
  if (!REGISTRATION_NUMBER_PATTERN.test(raw)) {
    errors.push({
      code: 'INVALID_REGISTRATION_NUMBER',
      message: `Invalid ROC registration number "${raw}". Expected 6 numeric digits.`,
      severity: 'error',
      segment: 'registrationNumber',
    })
    return
  }

  if (raw === '000000') {
    errors.push({
      code: 'INVALID_REGISTRATION_NUMBER',
      message: 'ROC registration number "000000" is invalid.',
      severity: 'error',
      segment: 'registrationNumber',
    })
  }
}

function buildCinSegments(
  metadata: CinMetadata,
): readonly IdentifierSegment[] {
  return [
    {
      key: 'listingStatus',
      label: 'Listing Status',
      raw: metadata.listingStatus,
      start: 0,
      end: 1,
      description: metadata.listingStatusLabel ?? undefined,
    },
    {
      key: 'nicCode',
      label: 'NIC Industry Code',
      raw: metadata.nicCode,
      start: 1,
      end: 6,
    },
    {
      key: 'stateCode',
      label: 'State / Jurisdiction Code',
      raw: metadata.stateCode,
      start: 6,
      end: 8,
      description: metadata.stateLabel ?? undefined,
    },
    {
      key: 'incorporationYear',
      label: 'Incorporation Year',
      raw: metadata.incorporationYear,
      start: 8,
      end: 12,
    },
    {
      key: 'companyType',
      label: 'Company Classification',
      raw: metadata.companyType,
      start: 12,
      end: 15,
      description: metadata.companyTypeLabel ?? undefined,
    },
    {
      key: 'registrationNumber',
      label: 'ROC Registration Number',
      raw: metadata.registrationNumber,
      start: 15,
      end: 21,
    },
  ]
}

/**
 * Performs structural validation and lookup recognition for an Indian Corporate
 * Identification Number (CIN).
 *
 * Separates three distinct concepts:
 * 1. `isStructurallyValid`: conforms to the 21-character CIN format.
 * 2. `recognitionStatus`: whether embedded codes are verified, historical,
 *    provisional, unconfirmed, or unknown.
 * 3. `verificationStatus`: always `'not_performed'` (no live MCA check).
 */
export function validateCin(
  input: string,
  options?: CinValidationOptions,
): CinValidationResult {
  const maxInputLength = options?.maxInputLength ?? DEFAULT_MAX_INPUT_LENGTH
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []

  const finalize = (
    normalized: string,
    isStructurallyValid: boolean,
    recognitionStatus: RecognitionStatus,
    metadata: CinMetadata | null,
    segments: readonly IdentifierSegment[],
  ): CinValidationResult => {
    const isRecognizedEnough =
      recognitionStatus === 'recognized' ||
      recognitionStatus === 'historical' ||
      recognitionStatus === 'provisional'

    return {
      input,
      normalized,
      kind: 'CIN',
      isStructurallyValid,
      recognitionStatus,
      isValid: isStructurallyValid && errors.length === 0 && isRecognizedEnough,
      verificationStatus: 'not_performed',
      errors,
      warnings,
      issues: [...errors, ...warnings],
      segments,
      metadata,
    }
  }

  if (input.length > maxInputLength) {
    errors.push({
      code: 'INPUT_TOO_LONG',
      message: `Input exceeds the maximum allowed length of ${maxInputLength} characters (received ${input.length}).`,
      severity: 'error',
    })
    return finalize('', false, 'unknown', null, [])
  }

  const normalized = normalizeIdentifier(input)
  if (normalized.length === 0) {
    errors.push({
      code: 'EMPTY_INPUT',
      message: 'CIN input is empty.',
      severity: 'error',
    })
    return finalize(normalized, false, 'unknown', null, [])
  }

  const referenceYear = resolveReferenceYear(options, errors)

  if (hasNonAscii(normalized)) {
    errors.push({
      code: 'NON_ASCII_CHARACTERS',
      message: 'CIN must contain only ASCII letters (A-Z) and digits (0-9); non-ASCII characters are not allowed.',
      severity: 'error',
    })
  } else if (WHITESPACE_PATTERN.test(normalized)) {
    errors.push({
      code: 'INTERNAL_WHITESPACE',
      message: 'CIN must not contain internal whitespace.',
      severity: 'error',
    })
  } else if (ASCII_ALPHANUMERIC_PATTERN.test(normalized)) {
    errors.push({
      code: 'INVALID_CHARACTERS',
      message: 'CIN must contain only ASCII letters (A-Z) and digits (0-9).',
      severity: 'error',
    })
  }

  if (normalized.length !== CIN_LENGTH) {
    errors.push({
      code: 'INVALID_LENGTH',
      message: `CIN must be exactly ${CIN_LENGTH} characters long (received ${normalized.length}).`,
      severity: 'error',
    })
    return finalize(normalized, false, 'unknown', null, [])
  }

  const listingStatus = normalized.slice(0, 1)
  const nicCode = normalized.slice(1, 6)
  const stateCode = normalized.slice(6, 8)
  const incorporationYear = normalized.slice(8, 12)
  const companyType = normalized.slice(12, 15)
  const registrationNumber = normalized.slice(15, 21)

  const listingResult = validateListingStatusSegment(listingStatus, errors)
  validateNicSegment(nicCode, errors, warnings)

  const stateEntry = lookupStateCode(stateCode)
  const stateStatus = validateLookupCodeSegment(
    stateCode,
    'stateCode',
    STATE_FORMAT_PATTERN,
    'jurisdiction code',
    stateEntry,
    errors,
    warnings,
  )

  const incorporationYearNumber = validateIncorporationYearSegment(
    incorporationYear,
    referenceYear,
    errors,
    warnings,
  )

  const classificationEntry = lookupClassificationCode(companyType)
  const companyTypeStatus = validateLookupCodeSegment(
    companyType,
    'companyType',
    COMPANY_TYPE_FORMAT_PATTERN,
    'company classification code',
    classificationEntry,
    errors,
    warnings,
  )

  validateRegistrationNumberSegment(registrationNumber, errors)

  const isStructurallyValid = errors.length === 0
  const recognitionStatus = worstRecognitionStatus([
    listingResult.recognition,
    mapLookupStatusToRecognition(stateStatus),
    mapLookupStatusToRecognition(companyTypeStatus),
  ])

  const metadata: CinMetadata = {
    listingStatus,
    listingStatusLabel: listingResult.entry?.label ?? null,
    nicCode,
    stateCode,
    stateLabel: stateEntry?.label ?? null,
    stateStatus,
    incorporationYear,
    incorporationYearNumber,
    companyType,
    companyTypeLabel: classificationEntry?.label ?? null,
    companyTypeStatus,
    registrationNumber,
  }

  return finalize(
    normalized,
    isStructurallyValid,
    recognitionStatus,
    metadata,
    buildCinSegments(metadata),
  )
}
