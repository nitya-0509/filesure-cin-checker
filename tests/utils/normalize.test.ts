import { describe, expect, it } from 'vitest'
import {
  hasNonAscii,
  normalizeIdentifier,
  toAsciiUpperCase,
} from '../../src/utils'

describe('normalizeIdentifier and ASCII case safety', () => {
  it('trims surrounding standard whitespace and uppercases ASCII letters', () => {
    expect(normalizeIdentifier('  ab123cd  ')).toBe('AB123CD')
    expect(normalizeIdentifier('\tabc-1234\n')).toBe('ABC-1234')
  })

  it('preserves internal whitespace for downstream validation', () => {
    expect(normalizeIdentifier(' ab 12 ')).toBe('AB 12')
    expect(normalizeIdentifier('aaa\t1234')).toBe('AAA\t1234')
  })

  it('returns an empty string for whitespace-only input', () => {
    expect(normalizeIdentifier('   ')).toBe('')
  })

  it('does NOT fold Unicode long s (ſ) or other non-ASCII letters into ASCII', () => {
    expect(normalizeIdentifier('ſLN0001')).toBe('ſLN0001')
    expect(normalizeIdentifier('aaſ1234')).toBe('AAſ1234')
    expect(toAsciiUpperCase('ſ')).toBe('ſ')
    expect(toAsciiUpperCase('ı')).toBe('ı') // Turkish dotless i
    expect(toAsciiUpperCase('ﬁ')).toBe('ﬁ') // Latin small ligature fi
    expect(toAsciiUpperCase('ß')).toBe('ß') // German sharp s
    expect(hasNonAscii('ſLN0001')).toBe(true)
    expect(hasNonAscii('aaſ1234')).toBe(true)
    expect(hasNonAscii('K12345')).toBe(true) // Kelvin sign U+212A
  })

  it('preserves zero-width spaces and en dashes so validators reject them', () => {
    expect(hasNonAscii('AAA\u200B1234')).toBe(true)
    expect(normalizeIdentifier('AAA\u200B1234')).toBe('AAA\u200B1234')
    expect(hasNonAscii('AAA–1234')).toBe(true)
    expect(normalizeIdentifier('AAA–1234')).toBe('AAA–1234')
    expect(hasNonAscii('AAA-1234')).toBe(false)
  })
})
