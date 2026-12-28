import { describe, expect, it } from 'vitest'
import { validateBatch } from '../../src/engine'

/**
 * ALL IDENTIFIERS BELOW ARE SYNTHETIC TEST FIXTURES.
 * They do not represent or verify any real MCA-registered entities.
 */
const REFERENCE_YEAR = 2026

describe('validateBatch (synthetic test data)', () => {
  it('handles empty input string cleanly', () => {
    const result = validateBatch('', { referenceYear: REFERENCE_YEAR })

    expect(result.entries).toEqual([])
    expect(result.summary).toEqual({
      totalLines: 0,
      nonEmptyLines: 0,
      emptyLines: 0,
      validCount: 0,
      invalidCount: 0,
      warningCount: 0,
      duplicateCount: 0,
      cinCount: 0,
      llpinCount: 0,
      unknownCount: 0,
    })
  })

  it('processes mixed CINs, LLPINs, empty lines, and unrecognized lines while preserving raw input and line numbers', () => {
    const input = [
      '  l12345mh2020plc000123  ',
      '',
      'aaa-1234',
      '   ',
      'AAA1234',
      'L12345MH2020PLC000123',
      'U12345DC2026PTC000123',
      'AAA 1234',
      'NOT-AN-ID',
    ].join('\r\n')

    const batch = validateBatch(input, { referenceYear: REFERENCE_YEAR })

    expect(batch.entries).toHaveLength(9)
    expect(batch.entries[0].lineNumber).toBe(1)
    expect(batch.entries[0].raw).toBe('  l12345mh2020plc000123  ')
    expect(batch.entries[0].result?.kind).toBe('CIN')
    expect(batch.entries[0].result?.isValid).toBe(true)
    expect(batch.entries[0].isDuplicate).toBe(false)

    expect(batch.entries[1].isEmpty).toBe(true)
    expect(batch.entries[1].lineNumber).toBe(2)

    expect(batch.entries[2].result?.kind).toBe('LLPIN')
    expect(batch.entries[2].result?.normalized).toBe('AAA-1234')
    expect(batch.entries[2].isDuplicate).toBe(false)

    expect(batch.entries[3].isEmpty).toBe(true)

    // Unhyphenated AAA1234 must match hyphenated aaa-1234 as a duplicate
    expect(batch.entries[4].lineNumber).toBe(5)
    expect(batch.entries[4].raw).toBe('AAA1234')
    expect(batch.entries[4].result?.normalized).toBe('AAA-1234')
    expect(batch.entries[4].isDuplicate).toBe(true)
    expect(batch.entries[4].duplicateOfLine).toBe(3)

    // Uppercase CIN duplicate of lowercase line 1
    expect(batch.entries[5].lineNumber).toBe(6)
    expect(batch.entries[5].isDuplicate).toBe(true)
    expect(batch.entries[5].duplicateOfLine).toBe(1)

    // Unconfirmed DC jurisdiction code must fail
    expect(batch.entries[6].result?.kind).toBe('CIN')
    expect(batch.entries[6].result?.isValid).toBe(false)
    expect(batch.entries[6].result?.errors.map((e) => e.code)).toContain(
      'UNCONFIRMED_JURISDICTION_CODE',
    )

    // LLPIN with internal whitespace routes to LLPIN validator and fails
    expect(batch.entries[7].result?.kind).toBe('LLPIN')
    expect(batch.entries[7].result?.isValid).toBe(false)
    expect(batch.entries[7].result?.errors.map((e) => e.code)).toContain(
      'INTERNAL_WHITESPACE',
    )

    // Unrecognized text stays kind: null
    expect(batch.entries[8].result?.kind).toBeNull()
    expect(batch.entries[8].result?.isValid).toBe(false)

    expect(batch.summary).toEqual({
      totalLines: 9,
      nonEmptyLines: 7,
      emptyLines: 2,
      validCount: 4,
      invalidCount: 3,
      warningCount: 0,
      duplicateCount: 2,
      cinCount: 3,
      llpinCount: 3,
      unknownCount: 1,
    })
  })

  it('handles very long individual lines without crashing or stalling', () => {
    const veryLongLine = 'A'.repeat(50_000)
    const batch = validateBatch(veryLongLine, { referenceYear: REFERENCE_YEAR })

    expect(batch.entries).toHaveLength(1)
    expect(batch.entries[0].result?.isValid).toBe(false)
    expect(batch.entries[0].result?.errors.map((e) => e.code)).toContain('INVALID_LENGTH')
  })

  it('processes a large synthetic batch accurately', () => {
    const lines: string[] = []
    for (let i = 1; i <= 2500; i += 1) {
      const serial = String(i).padStart(6, '0')
      lines.push(`U62011KA2024PTC${serial}`)
      const llpinSerial = String(i).padStart(4, '0')
      lines.push(`AAA-${llpinSerial}`)
    }
    // Add one duplicate synthetic CIN and one blank line
    lines.push('')
    lines.push('u62011ka2024ptc000001')

    const batch = validateBatch(lines.join('\n'), { referenceYear: REFERENCE_YEAR })

    expect(batch.summary.totalLines).toBe(5002)
    expect(batch.summary.nonEmptyLines).toBe(5001)
    expect(batch.summary.emptyLines).toBe(1)
    expect(batch.summary.duplicateCount).toBe(1)
    expect(batch.summary.cinCount).toBe(2501)
    expect(batch.summary.llpinCount).toBe(2500)
    expect(batch.summary.invalidCount).toBe(0)
    expect(batch.entries[5001].duplicateOfLine).toBe(1)
  })
})
