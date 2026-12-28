import { describe, expect, it } from 'vitest'
import { SYNTHETIC_SAMPLE_BATCH } from '../../src/data'
import { validateBatch } from '../../src/engine'
import {
  batchEntriesToCsv,
  escapeCsvCell,
  filterBatchEntries,
} from '../../src/utils'

describe('CSV export and result filtering helpers (synthetic test data)', () => {
  it('escapes commas, quotes, newlines, and spreadsheet formula prefixes', () => {
    expect(escapeCsvCell('simple')).toBe('simple')
    expect(escapeCsvCell('a,b')).toBe('"a,b"')
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""')
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"')
    expect(escapeCsvCell('a, "b"\nc')).toBe('"a, ""b""\nc"')
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
    expect(escapeCsvCell('  =SUM(A1:A2)')).toBe("'  =SUM(A1:A2)")
    expect(escapeCsvCell('+cmd')).toBe("'+cmd")
    expect(escapeCsvCell('-123')).toBe("'-123")
    expect(escapeCsvCell('@RISK')).toBe("'@RISK")
  })

  it('exports non-empty synthetic batch rows to CSV while excluding empty lines and respecting filters', () => {
    const batch = validateBatch(SYNTHETIC_SAMPLE_BATCH, { referenceYear: 2026 })
    const csv = batchEntriesToCsv(batch.entries)
    const rows = csv.split('\r\n')

    expect(rows).toHaveLength(1 + batch.summary.nonEmptyLines)
    expect(rows[0]).toContain('Original Input')
    expect(rows[0]).toContain('MCA Verification Status')
    expect(csv).toContain('not_performed')
    expect(csv).toContain('L12345MH2020PLC000123')
    expect(csv).toContain('AAA-1234')

    // Filtered export contains only matching rows
    const filtered = filterBatchEntries(batch.entries, {
      query: 'dc',
      type: 'CIN',
      status: 'provisional',
    })
    const filteredCsv = batchEntriesToCsv(filtered)
    const filteredRows = filteredCsv.split('\r\n')
    expect(filteredRows).toHaveLength(2) // header + 1 matching row
    expect(filteredRows[1]).toContain('U62011DC2026PTC000789')
    expect(filteredRows[1]).not.toContain('AAA-1234')
  })

  it('filters entries by combined type, status, duplicate keyword, and search query', () => {
    const batch = validateBatch(SYNTHETIC_SAMPLE_BATCH, { referenceYear: 2026 })

    const cinOnly = filterBatchEntries(batch.entries, {
      query: '',
      type: 'CIN',
      status: 'all',
    })
    expect(cinOnly.every((entry) => entry.result?.kind === 'CIN')).toBe(true)

    const provisionalOnly = filterBatchEntries(batch.entries, {
      query: '',
      type: 'all',
      status: 'provisional',
    })
    expect(provisionalOnly).toHaveLength(1)
    expect(provisionalOnly[0].result?.normalized).toBe('U62011DC2026PTC000789')

    const duplicatesOnly = filterBatchEntries(batch.entries, {
      query: '',
      type: 'all',
      status: 'duplicates',
    })
    expect(duplicatesOnly.length).toBe(batch.summary.duplicateCount)

    const duplicateSearch = filterBatchEntries(batch.entries, {
      query: 'duplicate',
      type: 'LLPIN',
      status: 'all',
    })
    expect(duplicateSearch).toHaveLength(1)
    expect(duplicateSearch[0].result?.normalized).toBe('AAA-1234')

    const combined = filterBatchEntries(batch.entries, {
      query: 'cg',
      type: 'CIN',
      status: 'needs_review',
    })
    expect(combined).toHaveLength(1)
    expect(combined[0].result?.normalized).toBe('U45200CG2020PTC000321')

    const searchMatches = filterBatchEntries(batch.entries, {
      query: 'karnataka',
      type: 'all',
      status: 'all',
    })
    expect(searchMatches).toHaveLength(1)
    expect(searchMatches[0].result?.normalized).toBe('U62011KA2024PTC000456')
  })
})
