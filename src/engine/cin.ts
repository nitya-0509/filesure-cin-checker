import { lookupClassificationCode, lookupListingStatus, lookupStateCode } from '../data'
import { normalizeIdentifier } from '../utils'
import type {
  CinMetadata,
  CinValidationOptions,
  CinValidationResult,
  IdentifierSegment,
  ValidationIssue,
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

/**
 * Performs structural and lookup-based validation of an Indian Corporate
 * Identification Number (CIN).
 *
 * NOTE: A structurally valid result does NOT confirm live MCA registration.
 * `verificationStatus` is always `'not_performed'`.
 */
export function validateCin(
  input: string,
  options?: CinValidationOptions,
): CinValidationResult {
  const normalized = normalizeIdentifier(input)
  const errors: ValidationIssue[] = []
  const warnings: ValidationIssue[] = []
  const referenceYear = options?.referenceYear ?? new Date().getFullYear()

  const finalize = (
    metadata: CinMetadata | null,
    segments: readonly IdentifierSegment[],
  ): CinValidationResult => ({
    input,
    normalized,
    kind: 'CIN',
    isValid: errors.length === 0,
    verificationStatus: 'not_performed',
    errors,
    warnings,
    issues: [...errors, ...warnings],
    segments,
    metadata,
  })

  if (normalized.length === 0) {
    errors.push({
      code: 'EMPTY_INPUT',
      message: 'CIN input is empty.',
      severity: 'error',
    })
    return finalize(null, [])
  }

  if (WHITESPACE_PATTERN.test(normalized)) {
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
    return finalize(null, [])
  }

  // If whitespace or invalid characters were present inside a 21-char string,
  // still inspect individual segments so callers receive actionable feedback.
  const listingStatus = normalized.slice(0, 1)
  const nicCode = normalized.slice(1, 6)
  const stateCode = normalized.slice(6, 8)
  const incorporationYear = normalized.slice(8, 12)
  const companyType = normalized.slice(12, 15)
  const registrationNumber = normalized.slice(15, 21)

  // 1. Listing status (position 1)
  const listingEntry = lookupListingStatus(listingStatus)
  if (!listingEntry) {
    errors.push({
      code: 'INVALID_LISTING_STATUS',
      message: `Invalid listing status prefix "${listingStatus}". Expected "L" (Listed) or "U" (Unlisted).`,
      severity: 'error',
      segment: 'listingStatus',
    })
  }

  // 2. Five-digit NIC code (positions 2–6)
  if (!NIC_PATTERN.test(nicCode)) {
    errors.push({
      code: 'INVALID_NIC_CODE',
      message: `Invalid NIC industry code "${nicCode}". Expected 5 numeric digits.`,
      severity: 'error',
      segment: 'nicCode',
    })
  } else if (nicCode === '00000') {
    warnings.push({
      code: 'ZERO_NIC_CODE',
      message:
        'NIC code "00000" is structurally numeric but warrants verification against official NIC classifications.',
      severity: 'warning',
      segment: 'nicCode',
    })
  }

  // 3. Two-character state / jurisdiction code (positions 7–8)
  const stateEntry = lookupStateCode(stateCode)
  if (!STATE_FORMAT_PATTERN.test(stateCode)) {
    errors.push({
      code: 'INVALID_JURISDICTION_FORMAT',
      message: `Invalid jurisdiction code format "${stateCode}". Expected 2 ASCII letters.`,
      severity: 'error',
      segment: 'stateCode',
    })
  } else if (!stateEntry) {
    errors.push({
      code: 'UNKNOWN_JURISDICTION_CODE',
      message: `Unknown jurisdiction code "${stateCode}". It is not present in verified or historical MCA CIN state mappings.`,
      severity: 'error',
      segment: 'stateCode',
    })
  } else if (stateEntry.status === 'historical') {
    const successorHint = stateEntry.successorCode
      ? ` Successor/current code is typically "${stateEntry.successorCode}".`
      : ''
    warnings.push({
      code: 'HISTORICAL_JURISDICTION_CODE',
      message: `Jurisdiction code "${stateCode}" (${stateEntry.label}) is historical or sub-jurisdictional.${successorHint}${stateEntry.notes ? ` ${stateEntry.notes}` : ''}`,
      severity: 'warning',
      segment: 'stateCode',
    })
  } else if (stateEntry.status === 'unconfirmed') {
    errors.push({
      code: 'UNCONFIRMED_JURISDICTION_CODE',
      message: `Jurisdiction code "${stateCode}" is unconfirmed and not treated as a verified CIN state code.${stateEntry.notes ? ` ${stateEntry.notes}` : ''}`,
      severity: 'error',
      segment: 'stateCode',
    })
  }

  // 4. Four-digit incorporation year (positions 9–12)
  let incorporationYearNumber: number | null = null
  if (!YEAR_PATTERN.test(incorporationYear)) {
    errors.push({
      code: 'INVALID_INCORPORATION_YEAR',
      message: `Invalid incorporation year "${incorporationYear}". Expected 4 numeric digits.`,
      severity: 'error',
      segment: 'incorporationYear',
    })
  } else {
    const parsedYear = Number.parseInt(incorporationYear, 10)
    incorporationYearNumber = parsedYear

    if (parsedYear === 0) {
      errors.push({
        code: 'INVALID_INCORPORATION_YEAR',
        message: 'Incorporation year "0000" is not a valid calendar year.',
        severity: 'error',
        segment: 'incorporationYear',
      })
    } else if (parsedYear > referenceYear) {
      errors.push({
        code: 'FUTURE_INCORPORATION_YEAR',
        message: `Incorporation year "${incorporationYear}" is in the future (reference year: ${referenceYear}).`,
        severity: 'error',
        segment: 'incorporationYear',
      })
    } else if (parsedYear < EARLY_YEAR_WARNING_THRESHOLD) {
      // Do NOT reject pre-1850 years as invalid: 1850 is not enforced as an official MCA minimum.
      warnings.push({
        code: 'EARLY_INCORPORATION_YEAR',
        message: `Incorporation year "${incorporationYear}" is unusually early; verify manually against official MCA records.`,
        severity: 'warning',
        segment: 'incorporationYear',
      })
    }
  }

  // 5. Three-character company classification code (positions 13–15)
  const classificationEntry = lookupClassificationCode(companyType)
  if (!COMPANY_TYPE_FORMAT_PATTERN.test(companyType)) {
    errors.push({
      code: 'INVALID_CLASSIFICATION_FORMAT',
      message: `Invalid company classification format "${companyType}". Expected 3 ASCII letters.`,
      severity: 'error',
      segment: 'companyType',
    })
  } else if (!classificationEntry) {
    errors.push({
      code: 'UNKNOWN_CLASSIFICATION_CODE',
      message: `Unknown company classification code "${companyType}". It is not present in verified or historical MCA mappings.`,
      severity: 'error',
      segment: 'companyType',
    })
  } else if (classificationEntry.status === 'historical') {
    const successorHint = classificationEntry.successorCode
      ? ` Successor/current code is typically "${classificationEntry.successorCode}".`
      : ''
    warnings.push({
      code: 'HISTORICAL_CLASSIFICATION_CODE',
      message: `Company classification code "${companyType}" (${classificationEntry.label}) is historical.${successorHint}${classificationEntry.notes ? ` ${classificationEntry.notes}` : ''}`,
      severity: 'warning',
      segment: 'companyType',
    })
  } else if (classificationEntry.status === 'unconfirmed') {
    errors.push({
      code: 'UNCONFIRMED_CLASSIFICATION_CODE',
      message: `Company classification code "${companyType}" is unconfirmed and not treated as a verified CIN classification.${classificationEntry.notes ? ` ${classificationEntry.notes}` : ''}`,
      severity: 'error',
      segment: 'companyType',
    })
  }

  // 6. Six-digit ROC registration number (positions 16–21)
  if (!REGISTRATION_NUMBER_PATTERN.test(registrationNumber)) {
    errors.push({
      code: 'INVALID_REGISTRATION_NUMBER',
      message: `Invalid ROC registration number "${registrationNumber}". Expected 6 numeric digits.`,
      severity: 'error',
      segment: 'registrationNumber',
    })
  } else if (registrationNumber === '000000') {
    errors.push({
      code: 'INVALID_REGISTRATION_NUMBER',
      message: 'ROC registration number "000000" is invalid.',
      severity: 'error',
      segment: 'registrationNumber',
    })
  }

  const metadata: CinMetadata = {
    listingStatus,
    listingStatusLabel: listingEntry?.label ?? null,
    nicCode,
    stateCode,
    stateLabel: stateEntry?.label ?? null,
    stateStatus: stateEntry?.status ?? 'unknown',
    incorporationYear,
    incorporationYearNumber,
    companyType,
    companyTypeLabel: classificationEntry?.label ?? null,
    companyTypeStatus: classificationEntry?.status ?? 'unknown',
    registrationNumber,
  }

  const segments: readonly IdentifierSegment[] = [
    {
      key: 'listingStatus',
      label: 'Listing Status',
      raw: listingStatus,
      start: 0,
      end: 1,
      description: listingEntry?.label,
    },
    {
      key: 'nicCode',
      label: 'NIC Industry Code',
      raw: nicCode,
      start: 1,
      end: 6,
    },
    {
      key: 'stateCode',
      label: 'State / Jurisdiction Code',
      raw: stateCode,
      start: 6,
      end: 8,
      description: stateEntry?.label,
    },
    {
      key: 'incorporationYear',
      label: 'Incorporation Year',
      raw: incorporationYear,
      start: 8,
      end: 12,
    },
    {
      key: 'companyType',
      label: 'Company Classification',
      raw: companyType,
      start: 12,
      end: 15,
      description: classificationEntry?.label,
    },
    {
      key: 'registrationNumber',
      label: 'ROC Registration Number',
      raw: registrationNumber,
      start: 15,
      end: 21,
    },
  ]

  return finalize(metadata, segments)
}
