import { describe, expect, it } from 'vitest'
import { DEFAULT_MAX_INPUT_LENGTH, validateCin } from '../../src/engine'

/**
 * ALL IDENTIFIERS BELOW ARE SYNTHETIC TEST FIXTURES.
 * They are constructed strictly to test structural validation and do not
 * represent or verify any real MCA-registered companies.
 */
const REFERENCE_YEAR = 2026

const SYNTHETIC_VALID_LISTED_CIN = 'L12345MH2020PLC000123'
const SYNTHETIC_VALID_UNLISTED_CIN = 'U62011KA2024PTC000456'

describe('validateCin (synthetic test data)', () => {
  it('accepts a valid-looking listed CIN as structurally valid and recognized', () => {
    const result = validateCin(SYNTHETIC_VALID_LISTED_CIN, { referenceYear: REFERENCE_YEAR })

    expect(result.isStructurallyValid).toBe(true)
    expect(result.recognitionStatus).toBe('recognized')
    expect(result.isValid).toBe(true)
    expect(result.kind).toBe('CIN')
    expect(result.normalized).toBe(SYNTHETIC_VALID_LISTED_CIN)
    expect(result.verificationStatus).toBe('not_performed')
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
    expect(result.metadata).toEqual({
      listingStatus: 'L',
      listingStatusLabel: 'Listed',
      nicCode: '12345',
      stateCode: 'MH',
      stateLabel: 'Maharashtra',
      stateStatus: 'verified',
      incorporationYear: '2020',
      incorporationYearNumber: 2020,
      companyType: 'PLC',
      companyTypeLabel: 'Public Limited Company',
      companyTypeStatus: 'verified',
      registrationNumber: '000123',
    })
    expect(result.segments).toHaveLength(6)
    expect(result.segments.map((segment) => segment.raw)).toEqual([
      'L',
      '12345',
      'MH',
      '2020',
      'PLC',
      '000123',
    ])
  })

  it('normalizes ASCII lowercase input and trims surrounding whitespace', () => {
    const result = validateCin(`  ${SYNTHETIC_VALID_UNLISTED_CIN.toLowerCase()}  `, {
      referenceYear: REFERENCE_YEAR,
    })

    expect(result.isStructurallyValid).toBe(true)
    expect(result.recognitionStatus).toBe('recognized')
    expect(result.isValid).toBe(true)
    expect(result.normalized).toBe(SYNTHETIC_VALID_UNLISTED_CIN)
    expect(result.metadata?.listingStatusLabel).toBe('Unlisted')
    expect(result.metadata?.stateLabel).toBe('Karnataka')
    expect(result.metadata?.companyTypeLabel).toBe('Private Limited Company')
  })

  it('rejects empty input and invalid lengths', () => {
    const empty = validateCin('   ', { referenceYear: REFERENCE_YEAR })
    expect(empty.isStructurallyValid).toBe(false)
    expect(empty.isValid).toBe(false)
    expect(empty.errors.map((e) => e.code)).toContain('EMPTY_INPUT')

    const tooShort = validateCin('U62011KA2024PTC00045', { referenceYear: REFERENCE_YEAR })
    expect(tooShort.isStructurallyValid).toBe(false)
    expect(tooShort.isValid).toBe(false)
    expect(tooShort.errors.map((e) => e.code)).toContain('INVALID_LENGTH')
    expect(tooShort.metadata).toBeNull()

    const tooLong = validateCin('U62011KA2024PTC0004567', { referenceYear: REFERENCE_YEAR })
    expect(tooLong.isStructurallyValid).toBe(false)
    expect(tooLong.isValid).toBe(false)
    expect(tooLong.errors.map((e) => e.code)).toContain('INVALID_LENGTH')
    expect(tooLong.metadata).toBeNull()
  })

  it('rejects invalid listing status prefixes', () => {
    const result = validateCin('X12345MH2020PTC000123', { referenceYear: REFERENCE_YEAR })

    expect(result.isStructurallyValid).toBe(false)
    expect(result.isValid).toBe(false)
    expect(result.errors.map((e) => e.code)).toContain('INVALID_LISTING_STATUS')
  })

  it('rejects invalid NIC characters and warns on 00000', () => {
    const invalidNic = validateCin('U12A45MH2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(invalidNic.isStructurallyValid).toBe(false)
    expect(invalidNic.isValid).toBe(false)
    expect(invalidNic.errors.map((e) => e.code)).toContain('INVALID_NIC_CODE')

    const zeroNic = validateCin('U00000MH2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(zeroNic.isStructurallyValid).toBe(true)
    expect(zeroNic.isValid).toBe(true)
    expect(zeroNic.warnings.map((w) => w.code)).toContain('ZERO_NIC_CODE')
  })

  it('accepts historical state codes structurally with historical recognition and warning', () => {
    const historicalCases = ['OR', 'TG', 'UR', 'UA', 'PN', 'TZ', 'DD', 'DN']

    for (const code of historicalCases) {
      const result = validateCin(`U12345${code}2012PTC000123`, {
        referenceYear: REFERENCE_YEAR,
      })

      expect(result.isStructurallyValid).toBe(true)
      expect(result.recognitionStatus).toBe('historical')
      expect(result.isValid).toBe(true)
      expect(result.metadata?.stateStatus).toBe('historical')
      expect(result.warnings.map((w) => w.code)).toContain('HISTORICAL_JURISDICTION_CODE')
    }
  })

  it('marks 2026 RoC restructuring codes and LA as provisional with warning (no hard rejection or year rule)', () => {
    const provisionalCases = ['DC', 'UW', 'MR', 'ME', 'WR', 'LA']

    for (const code of provisionalCases) {
      // Tested deliberately with pre-2026 year to verify no year-based rule is imposed
      const result = validateCin(`U12345${code}2019PTC000123`, {
        referenceYear: REFERENCE_YEAR,
      })

      expect(result.isStructurallyValid).toBe(true)
      expect(result.recognitionStatus).toBe('provisional')
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
      expect(result.metadata?.stateStatus).toBe('provisional')
      expect(result.warnings.map((w) => w.code)).toContain('PROVISIONAL_JURISDICTION_CODE')
    }
  })

  it('keeps structurally valid CINs with unconfirmed alias (CG) or unknown state (ZZ) structurally valid', () => {
    const cgResult = validateCin('U12345CG2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(cgResult.isStructurallyValid).toBe(true)
    expect(cgResult.recognitionStatus).toBe('unconfirmed')
    expect(cgResult.isValid).toBe(false)
    expect(cgResult.errors).toEqual([])
    expect(cgResult.warnings.map((w) => w.code)).toContain('UNCONFIRMED_JURISDICTION_CODE')

    const unknownResult = validateCin('U12345ZZ2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(unknownResult.isStructurallyValid).toBe(true)
    expect(unknownResult.recognitionStatus).toBe('unknown')
    expect(unknownResult.isValid).toBe(false)
    expect(unknownResult.errors).toEqual([])
    expect(unknownResult.warnings.map((w) => w.code)).toContain('UNKNOWN_JURISDICTION_CODE')
  })

  it('keeps structurally valid CINs with unconfirmed (ULC) or unknown (ZZZ) classifications structurally valid', () => {
    const unknown = validateCin('U12345MH2020ZZZ000123', { referenceYear: REFERENCE_YEAR })
    expect(unknown.isStructurallyValid).toBe(true)
    expect(unknown.recognitionStatus).toBe('unknown')
    expect(unknown.isValid).toBe(false)
    expect(unknown.errors).toEqual([])
    expect(unknown.warnings.map((w) => w.code)).toContain('UNKNOWN_CLASSIFICATION_CODE')

    const unconfirmed = validateCin('U12345MH2020ULC000123', { referenceYear: REFERENCE_YEAR })
    expect(unconfirmed.isStructurallyValid).toBe(true)
    expect(unconfirmed.recognitionStatus).toBe('unconfirmed')
    expect(unconfirmed.isValid).toBe(false)
    expect(unconfirmed.errors).toEqual([])
    expect(unconfirmed.warnings.map((w) => w.code)).toContain('UNCONFIRMED_CLASSIFICATION_CODE')
  })

  it('handles invalid referenceYear values (NaN, float, negative, zero) and default reference year', () => {
    const invalidYears = [Number.NaN, Number.POSITIVE_INFINITY, -1, 0, 2026.5, 10000]

    for (const refYear of invalidYears) {
      const result = validateCin(SYNTHETIC_VALID_LISTED_CIN, { referenceYear: refYear })
      expect(result.isStructurallyValid).toBe(false)
      expect(result.isValid).toBe(false)
      expect(result.errors.map((e) => e.code)).toContain('INVALID_REFERENCE_YEAR')
    }

    // Default referenceYear uses current calendar year
    const currentYear = new Date().getFullYear()
    const nextYear = String(currentYear + 1).padStart(4, '0')
    const futureDefault = validateCin(`U12345MH${nextYear}PTC000123`)
    expect(futureDefault.isStructurallyValid).toBe(false)
    expect(futureDefault.errors.map((e) => e.code)).toContain('FUTURE_INCORPORATION_YEAR')
  })

  it('rejects future and zero incorporation years, and warns without rejecting pre-1850 years', () => {
    const future = validateCin('U12345MH2027PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(future.isStructurallyValid).toBe(false)
    expect(future.errors.map((e) => e.code)).toContain('FUTURE_INCORPORATION_YEAR')

    const zeroYear = validateCin('U12345MH0000PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(zeroYear.isStructurallyValid).toBe(false)
    expect(zeroYear.errors.map((e) => e.code)).toContain('INVALID_INCORPORATION_YEAR')

    const alphaYear = validateCin('U12345MH20A0PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(alphaYear.isStructurallyValid).toBe(false)
    expect(alphaYear.errors.map((e) => e.code)).toContain('INVALID_INCORPORATION_YEAR')

    const earlyYear = validateCin('U12345MH1840PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(earlyYear.isStructurallyValid).toBe(true)
    expect(earlyYear.isValid).toBe(true)
    expect(earlyYear.warnings.map((w) => w.code)).toContain('EARLY_INCORPORATION_YEAR')
  })

  it('accepts all verified company classification codes', () => {
    const verifiedTypes = [
      'PTC',
      'PLC',
      'OPC',
      'GOI',
      'SGC',
      'FTC',
      'FLC',
      'GAP',
      'GAT',
      'NPL',
      'ULL',
      'ULT',
    ]

    for (const type of verifiedTypes) {
      const result = validateCin(`U12345MH2020${type}000123`, {
        referenceYear: REFERENCE_YEAR,
      })

      expect(result.isStructurallyValid).toBe(true)
      expect(result.recognitionStatus).toBe('recognized')
      expect(result.isValid).toBe(true)
    }
  })

  it('rejects invalid ROC registration serial numbers', () => {
    const zeroSerial = validateCin('U12345MH2020PTC000000', { referenceYear: REFERENCE_YEAR })
    expect(zeroSerial.isStructurallyValid).toBe(false)
    expect(zeroSerial.errors.map((e) => e.code)).toContain('INVALID_REGISTRATION_NUMBER')

    const alphaSerial = validateCin('U12345MH2020PTC00AB23', { referenceYear: REFERENCE_YEAR })
    expect(alphaSerial.isStructurallyValid).toBe(false)
    expect(alphaSerial.errors.map((e) => e.code)).toContain('INVALID_REGISTRATION_NUMBER')
  })

  it('rejects internal whitespace, tabs, non-ASCII chars, zero-width spaces, en dashes, and punctuation', () => {
    const withSpace = validateCin('U12345 MH2020PTC00123', { referenceYear: REFERENCE_YEAR })
    expect(withSpace.isStructurallyValid).toBe(false)
    expect(withSpace.errors.map((e) => e.code)).toContain('INTERNAL_WHITESPACE')

    const withTab = validateCin('U12345\tMH2020PTC00123', { referenceYear: REFERENCE_YEAR })
    expect(withTab.isStructurallyValid).toBe(false)
    expect(withTab.errors.map((e) => e.code)).toContain('INTERNAL_WHITESPACE')

    const withHyphen = validateCin('U12345-MH2020PTC00123', { referenceYear: REFERENCE_YEAR })
    expect(withHyphen.isStructurallyValid).toBe(false)
    expect(withHyphen.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')

    const withZeroWidth = validateCin('U12345MH2020PTC00012\u200B', {
      referenceYear: REFERENCE_YEAR,
    })
    expect(withZeroWidth.isStructurallyValid).toBe(false)
    expect(withZeroWidth.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const withEnDash = validateCin('U12345MH2020PTC00012–', {
      referenceYear: REFERENCE_YEAR,
    })
    expect(withEnDash.isStructurallyValid).toBe(false)
    expect(withEnDash.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const withLongS = validateCin('ſ12345MH2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(withLongS.isStructurallyValid).toBe(false)
    expect(withLongS.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const withComma = validateCin(`${SYNTHETIC_VALID_LISTED_CIN},`, {
      referenceYear: REFERENCE_YEAR,
    })
    expect(withComma.isStructurallyValid).toBe(false)
    expect(withComma.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')
  })

  it('enforces configurable maxInputLength limit', () => {
    const tooLong = validateCin('A'.repeat(DEFAULT_MAX_INPUT_LENGTH + 1))
    expect(tooLong.isStructurallyValid).toBe(false)
    expect(tooLong.errors.map((e) => e.code)).toContain('INPUT_TOO_LONG')

    const customLimit = validateCin(SYNTHETIC_VALID_LISTED_CIN, { maxInputLength: 10 })
    expect(customLimit.isStructurallyValid).toBe(false)
    expect(customLimit.errors.map((e) => e.code)).toContain('INPUT_TOO_LONG')
  })

  it('reports multiple segment errors and lookup warnings in a single pass', () => {
    const result = validateCin('Z12X45ZZ2099QQQ000000', { referenceYear: REFERENCE_YEAR })

    expect(result.isStructurallyValid).toBe(false)
    expect(result.isValid).toBe(false)
    expect(result.recognitionStatus).toBe('unknown')
    const errorCodes = result.errors.map((e) => e.code)
    expect(errorCodes).toContain('INVALID_LISTING_STATUS')
    expect(errorCodes).toContain('INVALID_NIC_CODE')
    expect(errorCodes).toContain('FUTURE_INCORPORATION_YEAR')
    expect(errorCodes).toContain('INVALID_REGISTRATION_NUMBER')

    const warningCodes = result.warnings.map((w) => w.code)
    expect(warningCodes).toContain('UNKNOWN_JURISDICTION_CODE')
    expect(warningCodes).toContain('UNKNOWN_CLASSIFICATION_CODE')
  })
})
