import { describe, expect, it } from 'vitest'
import {
  COMPANY_CLASSIFICATION_CODES,
  HISTORICAL_STATE_CODES,
  LISTING_STATUS_CODES,
  PROVISIONAL_STATE_CODES,
  STATE_CODES,
  UNCONFIRMED_CLASSIFICATION_CODES,
  UNCONFIRMED_STATE_CODES,
  VERIFIED_CLASSIFICATION_CODES,
  VERIFIED_STATE_CODES,
  lookupClassificationCode,
  lookupListingStatus,
  lookupStateCode,
} from '../../src/data'

describe('lookup tables separation, status, and evidence metadata', () => {
  it('classifies 2026 RoC restructuring codes and LA as provisional third-party evidence', () => {
    const provisionalCodes = ['DC', 'UW', 'MR', 'ME', 'WR', 'LA']

    for (const code of provisionalCodes) {
      expect(VERIFIED_STATE_CODES[code]).toBeUndefined()
      expect(PROVISIONAL_STATE_CODES[code]?.status).toBe('provisional')
      expect(PROVISIONAL_STATE_CODES[code]?.evidenceType).toBe('third_party_only')
      expect(lookupStateCode(code)?.status).toBe('provisional')
    }
  })

  it('distinguishes CT (verified) from CG (unconfirmed) for Chhattisgarh', () => {
    expect(VERIFIED_STATE_CODES.CT?.status).toBe('verified')
    expect(UNCONFIRMED_STATE_CODES.CG?.status).toBe('unconfirmed')
    expect(UNCONFIRMED_STATE_CODES.CG?.successorCode).toBe('CT')
    expect(VERIFIED_STATE_CODES.TS?.status).toBe('verified')
  })

  it('separates historical codes including PN and TZ with metadata', () => {
    expect(HISTORICAL_STATE_CODES.OR?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.OR?.successorCode).toBe('OD')
    expect(HISTORICAL_STATE_CODES.TG?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.UR?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.UA?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.PN?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.PN?.evidenceType).toBe('third_party_only')
    expect(HISTORICAL_STATE_CODES.TZ?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.TZ?.evidenceType).toBe('third_party_only')
    expect(HISTORICAL_STATE_CODES.DD?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.DN?.status).toBe('historical')
  })

  it('attaches source, evidenceType, and lastVerified to every lookup entry', () => {
    const allEntries = [
      ...Object.values(STATE_CODES),
      ...Object.values(LISTING_STATUS_CODES),
      ...Object.values(COMPANY_CLASSIFICATION_CODES),
    ]

    for (const entry of allEntries) {
      expect(entry.source.length).toBeGreaterThan(10)
      expect(entry.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect([
        'official_mca',
        'official_secondary',
        'third_party_only',
        'unverified',
      ]).toContain(entry.evidenceType)
    }
  })

  it('ensures state lookup partitions do not overlap', () => {
    const verifiedKeys = Object.keys(VERIFIED_STATE_CODES)
    const historicalKeys = Object.keys(HISTORICAL_STATE_CODES)
    const provisionalKeys = Object.keys(PROVISIONAL_STATE_CODES)
    const unconfirmedKeys = Object.keys(UNCONFIRMED_STATE_CODES)

    const allKeys = [
      ...verifiedKeys,
      ...historicalKeys,
      ...provisionalKeys,
      ...unconfirmedKeys,
    ]
    expect(new Set(allKeys).size).toBe(allKeys.length)
    expect(Object.keys(STATE_CODES)).toHaveLength(allKeys.length)
  })

  it('separates verified and unconfirmed company classification codes', () => {
    expect(VERIFIED_CLASSIFICATION_CODES.PTC?.status).toBe('verified')
    expect(VERIFIED_CLASSIFICATION_CODES.PLC?.status).toBe('verified')
    expect(VERIFIED_CLASSIFICATION_CODES.OPC?.status).toBe('verified')
    expect(VERIFIED_CLASSIFICATION_CODES.ULL?.status).toBe('verified')
    expect(UNCONFIRMED_CLASSIFICATION_CODES.ULC?.status).toBe('unconfirmed')
    expect(VERIFIED_CLASSIFICATION_CODES.ULC).toBeUndefined()
    expect(lookupClassificationCode('ulc')?.status).toBe('unconfirmed')
    expect(lookupClassificationCode('ZZZ')).toBeNull()
  })

  it('exposes L and U as verified listing status codes', () => {
    expect(Object.keys(LISTING_STATUS_CODES).sort()).toEqual(['L', 'U'])
    expect(lookupListingStatus('l')?.label).toBe('Listed')
    expect(lookupListingStatus('u')?.label).toBe('Unlisted')
    expect(lookupListingStatus('X')).toBeNull()
  })

  it('returns null for prototype property names and does not fold non-ASCII keys', () => {
    expect(lookupStateCode('toString')).toBeNull()
    expect(lookupClassificationCode('constructor')).toBeNull()
    expect(lookupListingStatus('valueOf')).toBeNull()
    expect(lookupStateCode('Tſ')).toBeNull()
  })
})
