import { describe, expect, it } from 'vitest'
import { validateCin } from '../../src/engine'

/**
 * ALL IDENTIFIERS BELOW ARE SYNTHETIC TEST FIXTURES.
 * They are constructed strictly to test structural validation and do not
 * represent or verify any real MCA-registered companies.
 */
const REFERENCE_YEAR = 2026

const SYNTHETIC_VALID_LISTED_CIN = 'L12345MH2020PLC000123'
const SYNTHETIC_VALID_UNLISTED_CIN = 'U62011KA2024PTC000456'

describe('validateCin (synthetic test data)', () => {
  it('accepts a valid-looking listed CIN and extracts all 6 segments and metadata', () => {
    const result = validateCin(SYNTHETIC_VALID_LISTED_CIN, { referenceYear: REFERENCE_YEAR })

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

  it('normalizes lowercase input and surrounding whitespace', () => {
    const result = validateCin(`  ${SYNTHETIC_VALID_UNLISTED_CIN.toLowerCase()}  `, {
      referenceYear: REFERENCE_YEAR,
    })

    expect(result.isValid).toBe(true)
    expect(result.input).toBe(`  ${SYNTHETIC_VALID_UNLISTED_CIN.toLowerCase()}  `)
    expect(result.normalized).toBe(SYNTHETIC_VALID_UNLISTED_CIN)
    expect(result.metadata?.listingStatusLabel).toBe('Unlisted')
    expect(result.metadata?.stateLabel).toBe('Karnataka')
    expect(result.metadata?.companyTypeLabel).toBe('Private Limited Company')
  })

  it('rejects empty input and invalid lengths', () => {
    const empty = validateCin('   ', { referenceYear: REFERENCE_YEAR })
    expect(empty.isValid).toBe(false)
    expect(empty.errors.map((e) => e.code)).toContain('EMPTY_INPUT')

    const tooShort = validateCin('U62011KA2024PTC00045', { referenceYear: REFERENCE_YEAR })
    expect(tooShort.isValid).toBe(false)
    expect(tooShort.errors.map((e) => e.code)).toContain('INVALID_LENGTH')
    expect(tooShort.metadata).toBeNull()

    const tooLong = validateCin('U62011KA2024PTC0004567', { referenceYear: REFERENCE_YEAR })
    expect(tooLong.isValid).toBe(false)
    expect(tooLong.errors.map((e) => e.code)).toContain('INVALID_LENGTH')
    expect(tooLong.metadata).toBeNull()
  })

  it('rejects invalid listing status prefixes', () => {
    // Synthetic CIN with invalid listing prefix "X"
    const result = validateCin('X12345MH2020PTC000123', { referenceYear: REFERENCE_YEAR })

    expect(result.isValid).toBe(false)
    expect(result.errors.map((e) => e.code)).toContain('INVALID_LISTING_STATUS')
  })

  it('rejects invalid NIC characters and warns on 00000', () => {
    // Synthetic CIN with non-numeric NIC code "12A45"
    const invalidNic = validateCin('U12A45MH2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(invalidNic.isValid).toBe(false)
    expect(invalidNic.errors.map((e) => e.code)).toContain('INVALID_NIC_CODE')

    // Synthetic CIN with all-zero NIC code "00000"
    const zeroNic = validateCin('U00000MH2020PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(zeroNic.isValid).toBe(true)
    expect(zeroNic.warnings.map((w) => w.code)).toContain('ZERO_NIC_CODE')
  })

  it('accepts historical state codes with a warning', () => {
    const historicalCases = ['OR', 'TG', 'UR', 'UA', 'PN', 'TZ', 'DD', 'DN']

    for (const code of historicalCases) {
      // Synthetic CIN using historical/sub-jurisdiction code
      const result = validateCin(`U12345${code}2012PTC000123`, {
        referenceYear: REFERENCE_YEAR,
      })

      expect(result.isValid).toBe(true)
      expect(result.metadata?.stateStatus).toBe('historical')
      expect(result.warnings.map((w) => w.code)).toContain('HISTORICAL_JURISDICTION_CODE')
    }
  })

  it('rejects unconfirmed 2026 RoC restructuring codes and CG alias', () => {
    const unconfirmedCases = ['DC', 'UW', 'MR', 'ME', 'WR', 'CG']

    for (const code of unconfirmedCases) {
      // Synthetic CIN using unconfirmed state code
      const result = validateCin(`U12345${code}2026PTC000123`, {
        referenceYear: REFERENCE_YEAR,
      })

      expect(result.isValid).toBe(false)
      expect(result.metadata?.stateStatus).toBe('unconfirmed')
      expect(result.errors.map((e) => e.code)).toContain('UNCONFIRMED_JURISDICTION_CODE')
    }
  })

  it('rejects unknown jurisdiction codes', () => {
    // Synthetic CIN using unknown jurisdiction code "ZZ"
    const result = validateCin('U12345ZZ2020PTC000123', { referenceYear: REFERENCE_YEAR })

    expect(result.isValid).toBe(false)
    expect(result.metadata?.stateStatus).toBe('unknown')
    expect(result.errors.map((e) => e.code)).toContain('UNKNOWN_JURISDICTION_CODE')
  })

  it('rejects future and zero incorporation years, and warns without rejecting pre-1850 years', () => {
    // Synthetic CIN with future year 2027 (relative to reference year 2026)
    const future = validateCin('U12345MH2027PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(future.isValid).toBe(false)
    expect(future.errors.map((e) => e.code)).toContain('FUTURE_INCORPORATION_YEAR')

    // Synthetic CIN with invalid year 0000
    const zeroYear = validateCin('U12345MH0000PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(zeroYear.isValid).toBe(false)
    expect(zeroYear.errors.map((e) => e.code)).toContain('INVALID_INCORPORATION_YEAR')

    // Synthetic CIN with non-digit year "20A0"
    const alphaYear = validateCin('U12345MH20A0PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(alphaYear.isValid).toBe(false)
    expect(alphaYear.errors.map((e) => e.code)).toContain('INVALID_INCORPORATION_YEAR')

    // Synthetic CIN with year 1840: MUST remain structurally valid (no 1850 hard minimum)
    const earlyYear = validateCin('U12345MH1840PTC000123', { referenceYear: REFERENCE_YEAR })
    expect(earlyYear.isValid).toBe(true)
    expect(earlyYear.warnings.map((w) => w.code)).toContain('EARLY_INCORPORATION_YEAR')
  })

  it('rejects unknown and unconfirmed classification codes', () => {
    // Synthetic CIN with unknown classification code "ZZZ"
    const unknown = validateCin('U12345MH2020ZZZ000123', { referenceYear: REFERENCE_YEAR })
    expect(unknown.isValid).toBe(false)
    expect(unknown.metadata?.companyTypeStatus).toBe('unknown')
    expect(unknown.errors.map((e) => e.code)).toContain('UNKNOWN_CLASSIFICATION_CODE')

    // Synthetic CIN with unconfirmed alias "ULC"
    const unconfirmed = validateCin('U12345MH2020ULC000123', { referenceYear: REFERENCE_YEAR })
    expect(unconfirmed.isValid).toBe(false)
    expect(unconfirmed.metadata?.companyTypeStatus).toBe('unconfirmed')
    expect(unconfirmed.errors.map((e) => e.code)).toContain('UNCONFIRMED_CLASSIFICATION_CODE')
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
      // Synthetic CIN for each verified classification code
      const result = validateCin(`U12345MH2020${type}000123`, {
        referenceYear: REFERENCE_YEAR,
      })

      expect(result.isValid).toBe(true)
      expect(result.metadata?.companyTypeStatus).toBe('verified')
    }
  })

  it('rejects invalid ROC registration serial numbers', () => {
    // Synthetic CIN with all-zero serial number "000000"
    const zeroSerial = validateCin('U12345MH2020PTC000000', { referenceYear: REFERENCE_YEAR })
    expect(zeroSerial.isValid).toBe(false)
    expect(zeroSerial.errors.map((e) => e.code)).toContain('INVALID_REGISTRATION_NUMBER')

    // Synthetic CIN with non-digit serial number "00AB23"
    const alphaSerial = validateCin('U12345MH2020PTC00AB23', { referenceYear: REFERENCE_YEAR })
    expect(alphaSerial.isValid).toBe(false)
    expect(alphaSerial.errors.map((e) => e.code)).toContain('INVALID_REGISTRATION_NUMBER')
  })

  it('rejects internal whitespace and special characters', () => {
    // Synthetic 21-char input containing an internal space
    const withSpace = validateCin('U12345 MH2020PTC00123', { referenceYear: REFERENCE_YEAR })
    expect(withSpace.isValid).toBe(false)
    expect(withSpace.errors.map((e) => e.code)).toContain('INTERNAL_WHITESPACE')

    // Synthetic 21-char input containing a hyphen
    const withHyphen = validateCin('U12345-MH2020PTC00123', { referenceYear: REFERENCE_YEAR })
    expect(withHyphen.isValid).toBe(false)
    expect(withHyphen.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')
  })

  it('reports multiple segment errors in a single pass', () => {
    // Synthetic 21-char CIN with invalid prefix, NIC, state, year, type, and serial
    const result = validateCin('Z12X45ZZ2099QQQ000000', { referenceYear: REFERENCE_YEAR })

    expect(result.isValid).toBe(false)
    const codes = result.errors.map((e) => e.code)
    expect(codes).toContain('INVALID_LISTING_STATUS')
    expect(codes).toContain('INVALID_NIC_CODE')
    expect(codes).toContain('UNKNOWN_JURISDICTION_CODE')
    expect(codes).toContain('FUTURE_INCORPORATION_YEAR')
    expect(codes).toContain('UNKNOWN_CLASSIFICATION_CODE')
    expect(codes).toContain('INVALID_REGISTRATION_NUMBER')
  })
})
