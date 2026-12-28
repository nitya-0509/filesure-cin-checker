import type { LookupStatus } from '../data'

/**
 * Core domain types for the UI-independent validation engine.
 * Do not import React, DOM, or browser APIs anywhere in src/engine/.
 */

/**
 * Default per-identifier character limit to guard against excessive processing.
 * Configurable via `options.maxInputLength`.
 */
export const DEFAULT_MAX_INPUT_LENGTH = 256

/**
 * Default maximum number of lines accepted by `validateBatch()`.
 * Configurable via `options.maxBatchLines`.
 */
export const DEFAULT_MAX_BATCH_LINES = 100_000

export type IdentifierKind = 'CIN' | 'LLPIN'

export type ValidationSeverity = 'error' | 'warning'

/**
 * Explicitly distinguishes local structural validation from live MCA
 * registration verification, which this engine does not perform.
 */
export type VerificationStatus = 'not_performed'

/**
 * Reflects recognition status of embedded lookup codes independently of
 * structural format validity.
 * - `'recognized'`: all lookup codes are verified.
 * - `'historical'`: structurally valid; one or more codes are historical/legacy.
 * - `'provisional'`: structurally valid; one or more codes rely on third-party/provisional evidence.
 * - `'unconfirmed'`: structurally valid; one or more codes are unconfirmed aliases.
 * - `'unknown'`: one or more codes are not present in lookup tables (or lookup format failed).
 * - `'not_applicable'`: identifier format does not embed lookup codes (LLPIN / unrecognized).
 */
export type RecognitionStatus =
  | 'recognized'
  | 'historical'
  | 'provisional'
  | 'unconfirmed'
  | 'unknown'
  | 'not_applicable'

export type ValidationIssueCode =
  | 'EMPTY_INPUT'
  | 'INPUT_TOO_LONG'
  | 'INTERNAL_WHITESPACE'
  | 'NON_ASCII_CHARACTERS'
  | 'INVALID_CHARACTERS'
  | 'INVALID_LENGTH'
  | 'INVALID_LISTING_STATUS'
  | 'INVALID_NIC_CODE'
  | 'ZERO_NIC_CODE'
  | 'INVALID_JURISDICTION_FORMAT'
  | 'HISTORICAL_JURISDICTION_CODE'
  | 'PROVISIONAL_JURISDICTION_CODE'
  | 'UNCONFIRMED_JURISDICTION_CODE'
  | 'UNKNOWN_JURISDICTION_CODE'
  | 'INVALID_INCORPORATION_YEAR'
  | 'FUTURE_INCORPORATION_YEAR'
  | 'EARLY_INCORPORATION_YEAR'
  | 'INVALID_REFERENCE_YEAR'
  | 'INVALID_CLASSIFICATION_FORMAT'
  | 'HISTORICAL_CLASSIFICATION_CODE'
  | 'PROVISIONAL_CLASSIFICATION_CODE'
  | 'UNCONFIRMED_CLASSIFICATION_CODE'
  | 'UNKNOWN_CLASSIFICATION_CODE'
  | 'INVALID_REGISTRATION_NUMBER'
  | 'INVALID_LLPIN_FORMAT'
  | 'ZERO_SERIAL_NUMBER'
  | 'UNRECOGNIZED_IDENTIFIER_FORMAT'

export interface ValidationIssue {
  readonly code: ValidationIssueCode
  readonly message: string
  readonly severity: ValidationSeverity
  readonly segment?: string
}

export interface IdentifierSegment {
  readonly key: string
  readonly label: string
  readonly raw: string
  readonly start: number
  readonly end: number
  readonly description?: string
}

export interface CinMetadata {
  readonly listingStatus: string
  readonly listingStatusLabel: string | null
  readonly nicCode: string
  readonly stateCode: string
  readonly stateLabel: string | null
  readonly stateStatus: LookupStatus | 'unknown'
  readonly incorporationYear: string
  readonly incorporationYearNumber: number | null
  readonly companyType: string
  readonly companyTypeLabel: string | null
  readonly companyTypeStatus: LookupStatus | 'unknown'
  readonly registrationNumber: string
}

export interface LlpinMetadata {
  readonly prefix: string
  readonly serialNumber: string
  readonly canonicalFormat: string
  readonly hadHyphen: boolean
}

export interface BaseValidationResult {
  readonly input: string
  readonly normalized: string
  readonly kind: IdentifierKind | null
  /**
   * True when the identifier follows the structural format (character set,
   * length, segment shapes), independent of whether lookup codes are recognized.
   */
  readonly isStructurallyValid: boolean
  /**
   * Code lookup recognition status, separate from structural validity.
   */
  readonly recognitionStatus: RecognitionStatus
  /**
   * Overall validation flag:
   * - True when `isStructurallyValid` is true, there are no errors, and codes
   *   are recognized, historical, or provisional (or `'not_applicable'` for LLPIN).
   * - False when malformed or when embedded codes are `'unconfirmed'` / `'unknown'`.
   * Always independent of live MCA verification (`verificationStatus: 'not_performed'`).
   */
  readonly isValid: boolean
  readonly verificationStatus: VerificationStatus
  readonly errors: readonly ValidationIssue[]
  readonly warnings: readonly ValidationIssue[]
  readonly issues: readonly ValidationIssue[]
  readonly segments: readonly IdentifierSegment[]
}

export interface CinValidationResult extends BaseValidationResult {
  readonly kind: 'CIN'
  readonly metadata: CinMetadata | null
}

export interface LlpinValidationResult extends BaseValidationResult {
  readonly kind: 'LLPIN'
  readonly metadata: LlpinMetadata | null
}

export interface UnknownValidationResult extends BaseValidationResult {
  readonly kind: null
  readonly metadata: null
}

export type ValidationResult =
  | CinValidationResult
  | LlpinValidationResult
  | UnknownValidationResult

export interface ValidationInputOptions {
  /**
   * Maximum allowed raw input length before rejecting with `INPUT_TOO_LONG`.
   * Defaults to `DEFAULT_MAX_INPUT_LENGTH` (256).
   */
  readonly maxInputLength?: number
}

export interface CinValidationOptions extends ValidationInputOptions {
  /**
   * Optional override for the current calendar year, useful for deterministic tests.
   * Must be an integer between 1 and 9999; invalid values (including `NaN`) produce
   * an `INVALID_REFERENCE_YEAR` error. Defaults to `new Date().getFullYear()`.
   */
  readonly referenceYear?: number
}

export interface BatchValidationOptions extends CinValidationOptions {
  /**
   * Maximum allowed number of lines in a batch before throwing a `RangeError`.
   * Defaults to `DEFAULT_MAX_BATCH_LINES` (100,000).
   */
  readonly maxBatchLines?: number
}

export interface BatchEntry {
  readonly lineNumber: number
  readonly raw: string
  readonly isEmpty: boolean
  readonly isDuplicate: boolean
  readonly duplicateOfLine: number | null
  readonly result: ValidationResult | null
}

export interface BatchValidationSummary {
  readonly totalLines: number
  readonly nonEmptyLines: number
  readonly emptyLines: number
  readonly validCount: number
  readonly invalidCount: number
  readonly structurallyValidCount: number
  readonly structurallyInvalidCount: number
  readonly recognizedCount: number
  readonly historicalCount: number
  readonly provisionalCount: number
  readonly unrecognizedCodeCount: number
  readonly warningCount: number
  readonly duplicateCount: number
  readonly cinCount: number
  readonly llpinCount: number
  readonly unknownCount: number
}

export interface BatchValidationResult {
  readonly entries: readonly BatchEntry[]
  readonly summary: BatchValidationSummary
}
