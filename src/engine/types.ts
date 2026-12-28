import type { LookupStatus } from '../data'

/**
 * Core domain types for the UI-independent validation engine.
 * Do not import React, DOM, or browser APIs anywhere in src/engine/.
 */

export type IdentifierKind = 'CIN' | 'LLPIN'

export type ValidationSeverity = 'error' | 'warning'

/**
 * Explicitly distinguishes local structural validation from live MCA
 * registration verification, which this engine does not perform.
 */
export type VerificationStatus = 'not_performed'

export interface ValidationIssue {
  readonly code: string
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

export interface CinValidationOptions {
  /**
   * Optional override for the current calendar year, useful for deterministic tests.
   * Defaults to `new Date().getFullYear()`.
   */
  readonly referenceYear?: number
}

export type BatchValidationOptions = CinValidationOptions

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
