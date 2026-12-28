import { describe, expect, it } from 'vitest'
import { validateLlpin } from '../../src/engine'

/**
 * ALL IDENTIFIERS BELOW ARE SYNTHETIC TEST FIXTURES.
 * They are constructed strictly to test structural validation and do not
 * represent or verify any real MCA-registered LLPs.
 */

describe('validateLlpin (synthetic test data)', () => {
  it('accepts a valid hyphenated LLPIN and extracts only prefix and serial', () => {
    const result = validateLlpin('AAA-1234')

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

  it('normalizes lowercase input and trims surrounding whitespace', () => {
    const hyphenated = validateLlpin('  abc-0421  ')
    expect(hyphenated.isValid).toBe(true)
    expect(hyphenated.input).toBe('  abc-0421  ')
    expect(hyphenated.normalized).toBe('ABC-0421')

    const unhyphenated = validateLlpin('\t xyz0007 \n')
    expect(unhyphenated.isValid).toBe(true)
    expect(unhyphenated.normalized).toBe('XYZ-0007')
  })

  it('accepts serial 0000 structurally with a warning (no unverified prohibition)', () => {
    const result = validateLlpin('AAA-0000')

    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual([])
    expect(result.warnings.map((w) => w.code)).toContain('ZERO_SERIAL_NUMBER')
    expect(result.metadata?.serialNumber).toBe('0000')
  })

  it('rejects internal whitespace', () => {
    const cases = ['AAA 1234', 'A AA-1234', 'AAA -1234', 'AAA- 1234', 'AAA 12 34']

    for (const sample of cases) {
      const result = validateLlpin(sample)
      expect(result.isValid).toBe(false)
      expect(result.errors.map((e) => e.code)).toContain('INTERNAL_WHITESPACE')
      expect(result.metadata).toBeNull()
    }
  })

  it('rejects empty input, invalid lengths, invalid characters, and malformed patterns', () => {
    expect(validateLlpin('   ').errors.map((e) => e.code)).toContain('EMPTY_INPUT')
    expect(validateLlpin('AA-1234').isValid).toBe(false)
    expect(validateLlpin('AAA-123').isValid).toBe(false)
    expect(validateLlpin('AAA-12345').isValid).toBe(false)
    expect(validateLlpin('1AA-1234').errors.map((e) => e.code)).toContain('INVALID_LLPIN_FORMAT')
    expect(validateLlpin('AAA-12A4').errors.map((e) => e.code)).toContain('INVALID_LLPIN_FORMAT')
    expect(validateLlpin('AA-A1234').errors.map((e) => e.code)).toContain('INVALID_LLPIN_FORMAT')
    expect(validateLlpin('AAA--1234').isValid).toBe(false)
    expect(validateLlpin('AAA_1234').errors.map((e) => e.code)).toContain('INVALID_CHARACTERS')
  })
})
