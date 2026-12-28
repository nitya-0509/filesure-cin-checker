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
      structurallyValidCount: 0,
      structurallyInvalidCount: 0,
      recognizedCount: 0,
      historicalCount: 0,
      provisionalCount: 0,
      unrecognizedCodeCount: 0,
      warningCount: 0,
      duplicateCount: 0,
      cinCount: 0,
      llpinCount: 0,
      unknownCount: 0,
    })
  })

  it('processes mixed CINs, LLPINs, empty lines, trailing newline, and distinguishes structural validity from recognition', () => {
    const input = [
      '  l12345mh2020plc000123  ',
      '',
      'aaa-1234',
      '   ',
      'AAA1234',
      'L12345MH2020PLC000123',
      'U12345DC2026PTC000123',
      'U12345OR2012PTC000123',
      'U12345ZZ2020PTC000123',
      'AAA 1234',
      '',
    ].join('\r\n')

    const batch = validateBatch(input, { referenceYear: REFERENCE_YEAR })

    expect(batch.entries).toHaveLength(11)
    expect(batch.entries[0].raw).toBe('  l12345mh2020plc000123  ')
    expect(batch.entries[0].result?.isStructurallyValid).toBe(true)
    expect(batch.entries[0].result?.recognitionStatus).toBe('recognized')

    // Unhyphenated AAA1234 matches hyphenated aaa-1234 as duplicate
    expect(batch.entries[4].isDuplicate).toBe(true)
    expect(batch.entries[4].duplicateOfLine).toBe(3)

    // Uppercase CIN duplicate of lowercase line 1
    expect(batch.entries[5].isDuplicate).toBe(true)
    expect(batch.entries[5].duplicateOfLine).toBe(1)

    // Provisional DC code: structurally valid, provisional recognition, warning emitted
    expect(batch.entries[6].result?.isStructurallyValid).toBe(true)
    expect(batch.entries[6].result?.recognitionStatus).toBe('provisional')
    expect(batch.entries[6].result?.isValid).toBe(true)

    // Historical OR code: structurally valid, historical recognition
    expect(batch.entries[7].result?.isStructurallyValid).toBe(true)
    expect(batch.entries[7].result?.recognitionStatus).toBe('historical')
    expect(batch.entries[7].result?.isValid).toBe(true)

    // Unknown ZZ code: structurally valid, NOT recognized, isValid: false
    expect(batch.entries[8].result?.isStructurallyValid).toBe(true)
    expect(batch.entries[8].result?.recognitionStatus).toBe('unknown')
    expect(batch.entries[8].result?.isValid).toBe(false)

    // LLPIN with internal space
    expect(batch.entries[9].result?.kind).toBe('LLPIN')
    expect(batch.entries[9].result?.isStructurallyValid).toBe(false)

    expect(batch.summary).toEqual({
      totalLines: 11,
      nonEmptyLines: 8,
      emptyLines: 3,
      validCount: 6,
      invalidCount: 2,
      structurallyValidCount: 7,
      structurallyInvalidCount: 1,
      recognizedCount: 2,
      historicalCount: 1,
      provisionalCount: 1,
      unrecognizedCodeCount: 1,
      warningCount: 3,
      duplicateCount: 2,
      cinCount: 5,
      llpinCount: 3,
      unknownCount: 0,
    })
  })

  it('does NOT misroute junk text, labels, punctuation, or Unicode spoofs as CINs or duplicates', () => {
    const input = [
      'HELLO WORLD FOO',
      'HELLO WORLD FOO',
      'LLPIN: AAA-1234',
      'AA1234',
      'AAA-1234,',
      '"AAA-1234"',
      'ſLN0001',
      'aaſ1234',
      'AAA--1234',
      'AAA–1234',
      'AAA\u200B1234',
    ].join('\n')

    const batch = validateBatch(input, { referenceYear: REFERENCE_YEAR })

    // Repeated invalid junk must NOT be flagged as duplicate
    expect(batch.entries[0].result?.kind).toBeNull()
    expect(batch.entries[1].result?.kind).toBeNull()
    expect(batch.entries[1].isDuplicate).toBe(false)
    expect(batch.summary.duplicateCount).toBe(0)

    // Labels and short strings must not be routed to CIN
    expect(batch.entries[2].result?.kind).toBeNull()
    expect(batch.entries[2].result?.isStructurallyValid).toBe(false)
    expect(batch.entries[3].result?.kind).toBeNull()
    expect(batch.entries[3].result?.isStructurallyValid).toBe(false)

    // Trailing comma and quotes must NOT be silently stripped
    expect(batch.entries[4].result?.isStructurallyValid).toBe(false)
    expect(batch.entries[5].result?.isStructurallyValid).toBe(false)

    // Unicode long s, en dash, and zero-width space rejected explicitly
    expect(batch.entries[6].result?.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')
    expect(batch.entries[7].result?.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')
    expect(batch.entries[8].result?.kind).toBe('LLPIN')
    expect(batch.entries[8].result?.errors.map((e) => e.code)).toContain('INVALID_LLPIN_FORMAT')
    expect(batch.entries[9].result?.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')
    expect(batch.entries[10].result?.errors.map((e) => e.code)).toContain('NON_ASCII_CHARACTERS')

    expect(batch.summary.cinCount).toBe(0)
    expect(batch.summary.validCount).toBe(0)
    expect(batch.summary.structurallyValidCount).toBe(0)
  })

  it('enforces maxInputLength on very long lines without stalling', () => {
    const veryLongLine = 'A'.repeat(50_000)
    const batch = validateBatch(veryLongLine, { referenceYear: REFERENCE_YEAR })

    expect(batch.entries).toHaveLength(1)
    expect(batch.entries[0].result?.isStructurallyValid).toBe(false)
    expect(batch.entries[0].result?.errors.map((e) => e.code)).toContain('INPUT_TOO_LONG')
  })

  it('enforces configurable maxBatchLines limit', () => {
    const lines = 'AAA-1234\nAAA-1235\nAAA-1236'
    expect(() => validateBatch(lines, { maxBatchLines: 2 })).toThrow(RangeError)
  })

  it('processes a large synthetic batch accurately', () => {
    const lines: string[] = []
    for (let i = 1; i <= 2500; i += 1) {
      const serial = String(i).padStart(6, '0')
      lines.push(`U62011KA2024PTC${serial}`)
      const llpinSerial = String(i).padStart(4, '0')
      lines.push(`AAA-${llpinSerial}`)
    }
    lines.push('')
    lines.push('u62011ka2024ptc000001')

    const batch = validateBatch(lines.join('\n'), { referenceYear: REFERENCE_YEAR })

    expect(batch.summary.totalLines).toBe(5002)
    expect(batch.summary.nonEmptyLines).toBe(5001)
    expect(batch.summary.emptyLines).toBe(1)
    expect(batch.summary.duplicateCount).toBe(1)
    expect(batch.summary.cinCount).toBe(2501)
    expect(batch.summary.llpinCount).toBe(2500)
    expect(batch.summary.recognizedCount).toBe(2501)
    expect(batch.summary.structurallyValidCount).toBe(5001)
    expect(batch.summary.invalidCount).toBe(0)
    expect(batch.entries[5001].duplicateOfLine).toBe(1)
  })
})
