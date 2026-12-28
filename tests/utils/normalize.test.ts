import { describe, expect, it } from 'vitest'
import { normalizeIdentifier } from '../../src/utils'

describe('normalizeIdentifier', () => {
  it('trims surrounding whitespace and uppercases input', () => {
    expect(normalizeIdentifier('  ab123cd  ')).toBe('AB123CD')
  })

  it('preserves internal whitespace for downstream validation', () => {
    expect(normalizeIdentifier(' ab 12 ')).toBe('AB 12')
  })

  it('returns an empty string for whitespace-only input', () => {
    expect(normalizeIdentifier('   ')).toBe('')
  })
})
