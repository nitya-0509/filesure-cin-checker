import { describe, expect, it } from 'vitest'
import { DEFAULT_MAX_INPUT_LENGTH, validateLlpin } from '../../src/engine'

/**
 * ALL IDENTIFIERS BELOW ARE SYNTHETIC TEST FIXTURES.
 * They are constructed strictly to test structural validation and do not
 * represent or verify any real MCA-registered LLPs.
 */

describe('validateLlpin (synthetic test data)', () => {
  it('accepts a valid hyphenated LLPIN and extracts only prefix and serial', () => {
    const result = validateLlpin('AAA-1234')

    expect(result.isStructurallyValid).toBe(true)
    expect(result.recognitionStatus).toBe('not_applicable')
    expect(result.isValid).toBe(true)
    expect(result.kind).toBe('LLPIN')
    expect(result.normalized).toBe('AAA-1234')
    expect(result.verificationStatus).toBe('not_performed')
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
    expect(result.metadata).toEqual({
      prefix: 'AAA',
      serialNumber: '1234',
      canonicalFormat: 'AAA-1234',
      hadHyphen: true,
    })
    expect(Object.keys(result.metadata ?? {}).sort()).toEqual([
      'canonicalFormat',
      'hadHyphen',
      'prefix',
      'serialNumber',
    ])
    expect(result.segments).toHaveLength(3)
  })

  it('accepts a valid unhyphenated LLPIN and returns canonical AAA-1234 format', () => {
    const result = validateLlpin('AAZ9876')

    expect(result.isStructurallyValid).toBe(true)
    expect(result.isValid).toBe(true)
    expect(result.normalized).toBe('AAZ-9876')
    expect(result.metadata).toEqual({
      prefix: 'AAZ',
      serialNumber: '9876',
      canonicalFormat: 'AAZ-9876',
      hadHyphen: false,
    })
    expect(result.segments).toHaveLength(2)
  })

  it('normalizes ASCII lowercase input and trims surrounding whitespace', () => {
    const hyphenated = validateLlpin('  abc-0421  ')
    expect(hyphenated.isStructurallyValid).toBe(true)
    expect(hyphenated.normalized).toBe('ABC-0421')

    const unhyphenated = validateLlpin('\t xyz0007 \n')
    expect(unhyphenated.isStructurallyValid).toBe(true)
    expect(unhyphenated.normalized).toBe('XYZ-0007')
  })

  it('accepts serial 0000 structurally with a warning', () => {
    const result = validateLlpin('AAA-0000')

    expect(result.isStructurallyValid).toBe(true)
    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual([])
    expect(result.warnings.map((w) => w.code)).toContain('ZERO_SERIAL_NUMBER')
    expect(result.metadata?.serialNumber).toBe('0000')
  })

  it('rejects Unicode long s and other non-ASCII letters that fold to ASCII', () => {
    const longSStart = validateLlpin('ſLN0001')
    expect(longSStart.isStructurallyValid).toBe(false)
    expect(longSStart.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const longSMiddle = validateLlpin('aaſ1234')
    expect(longSMiddle.isStructurallyValid).toBe(false)
    expect(longSMiddle.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const dotlessI = validateLlpin('AıA-1234')
    expect(dotlessI.isStructurallyValid).toBe(false)
    expect(dotlessI.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const kelvinSign = validateLlpin('KAA-1234')
    expect(kelvinSign.isStructurallyValid).toBe(false)
    expect(kelvinSign.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')
  })

  it('rejects zero-width spaces, en dashes, internal tabs, and internal spaces', () => {
    const zeroWidth = validateLlpin('AAA\u200B1234')
    expect(zeroWidth.isStructurallyValid).toBe(false)
    expect(zeroWidth.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const enDash = validateLlpin('AAA–1234')
    expect(enDash.isStructurallyValid).toBe(false)
    expect(enDash.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    const whitespaceCases = [
      'AAA 1234',
      'A AA-1234',
      'AAA -1234',
      'AAA- 1234',
      'AAA\t1234',
    ]

    for (const sample of whitespaceCases) {
      const result = validateLlpin(sample)
      expect(result.isStructurallyValid).toBe(false)
      expect(result.errors.map((e) => e.code)).toContain('INTERNAL_WHITESPACE')
      expect(result.metadata).toBeNull()
    }
  })

  it('rejects consecutive hyphens, trailing commas, quotes, empty input, and invalid lengths/formats', () => {
    const doubleHyphen = validateLlpin('AAA--1234')
    expect(doubleHyphen.isStructurallyValid).toBe(false)
    expect(doubleHyphen.errors.map((e) => e.code)).toContain('INVALID_LLPIN_FORMAT')

    const trailingComma = validateLlpin('AAA-1234,')
    expect(trailingComma.isStructurallyValid).toBe(false)
    expect(trailingComma.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')

    const quoted = validateLlpin('"AAA-1234"')
    expect(quoted.isStructurallyValid).toBe(false)
    expect(quoted.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')

    expect(validateLlpin('   ').errors.map((e) => e.code)).toContain('EMPTY_INPUT')
    expect(validateLlpin('AA-1234').isStructurallyValid).toBe(false)
    expect(validateLlpin('AAA-123').isStructurallyValid).toBe(false)
    expect(validateLlpin('AAA-12345').isStructurallyValid).toBe(false)
    expect(validateLlpin('1AA-1234').errors.map((e) => e.code)).toContain(
      'INVALID_LLPIN_FORMAT',
    )
    expect(validateLlpin('AAA-12A4').errors.map((e) => e.code)).toContain(
      'INVALID_LLPIN_FORMAT',
    )
    expect(validateLlpin('AA-A1234').errors.map((e) => e.code)).toContain(
      'INVALID_LLPIN_FORMAT',
    )
    expect(validateLlpin('AAA_1234').errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')
  })

  it('enforces configurable maxInputLength limit', () => {
    const tooLong = validateLlpin('A'.repeat(DEFAULT_MAX_INPUT_LENGTH + 1))
    expect(tooLong.isStructurallyValid).toBe(false)
    expect(tooLong.errors.map((e) => e.code)).toContain('INPUT_TOO_LONG')
  })
})
