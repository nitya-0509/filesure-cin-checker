import { describe, expect, it } from 'vitest'
import {
  COMPANY_CLASSIFICATION_CODES,
  HISTORICAL_STATE_CODES,
  LISTING_STATUS_CODES,
  STATE_CODES,
  UNCONFIRMED_CLASSIFICATION_CODES,
  UNCONFIRMED_STATE_CODES,
  VERIFIED_CLASSIFICATION_CODES,
  VERIFIED_STATE_CODES,
  lookupClassificationCode,
  lookupListingStatus,
  lookupStateCode,
} from '../../src/data'

describe('lookup tables separation and integrity', () => {
  it('keeps unconfirmed 2026 RoC restructuring codes out of verified state codes', () => {
    const unconfirmedCodes = ['DC', 'UW', 'MR', 'ME', 'WR']

    for (const code of unconfirmedCodes) {
      expect(VERIFIED_STATE_CODES[code]).toBeUndefined()
      expect(UNCONFIRMED_STATE_CODES[code]?.status).toBe('unconfirmed')
      expect(lookupStateCode(code)?.status).toBe('unconfirmed')
    }
  })

  it('distinguishes CT (verified) from CG (unconfirmed) for Chhattisgarh', () => {
    expect(VERIFIED_STATE_CODES.CT?.status).toBe('verified')
    expect(UNCONFIRMED_STATE_CODES.CG?.status).toBe('unconfirmed')
    expect(UNCONFIRMED_STATE_CODES.CG?.successorCode).toBe('CT')
  })

  it('separates historical codes with successor references where known', () => {
    expect(HISTORICAL_STATE_CODES.OR?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.OR?.successorCode).toBe('OD')
    expect(HISTORICAL_STATE_CODES.TG?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.UR?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.UA?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.PN?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.TZ?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.DD?.status).toBe('historical')
    expect(HISTORICAL_STATE_CODES.DN?.status).toBe('historical')
  })

  it('ensures state lookup partitions do not overlap', () => {
    const verifiedKeys = Object.keys(VERIFIED_STATE_CODES)
    const historicalKeys = Object.keys(HISTORICAL_STATE_CODES)
    const unconfirmedKeys = Object.keys(UNCONFIRMED_STATE_CODES)

    const allKeys = [...verifiedKeys, ...historicalKeys, ...unconfirmedKeys]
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
    expect(Object.keys(COMPANY_CLASSIFICATION_CODES).length).toBeGreaterThanOrEqual(
      Object.keys(VERIFIED_CLASSIFICATION_CODES).length,
    )
  })

  it('exposes L and U as verified listing status codes', () => {
    expect(Object.keys(LISTING_STATUS_CODES).sort()).toEqual(['L', 'U'])
    expect(lookupListingStatus('l')?.label).toBe('Listed')
    expect(lookupListingStatus('u')?.label).toBe('Unlisted')
    expect(lookupListingStatus('X')).toBeNull()
  })

  it('returns null for prototype property names', () => {
    expect(lookupStateCode('toString')).toBeNull()
    expect(lookupClassificationCode('constructor')).toBeNull()
    expect(lookupListingStatus('valueOf')).toBeNull()
  })
})
