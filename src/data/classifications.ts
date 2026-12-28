import type { LookupEntry, LookupTable } from './types'

/**
 * Verified CIN listing status prefixes (position 1).
 */
export const LISTING_STATUS_CODES: LookupTable = {
  L: { code: 'L', label: 'Listed', status: 'verified' },
  U: { code: 'U', label: 'Unlisted', status: 'verified' },
}

/**
 * Verified 3-character CIN company classification codes (positions 13–15, 1-indexed).
 */
export const VERIFIED_CLASSIFICATION_CODES: LookupTable = {
  FLC: { code: 'FLC', label: 'Financial Lease Company (Public)', status: 'verified' },
  FTC: { code: 'FTC', label: 'Subsidiary of a Foreign Company', status: 'verified' },
  GAP: { code: 'GAP', label: 'General Association - Public', status: 'verified' },
  GAT: { code: 'GAT', label: 'General Association - Private', status: 'verified' },
  GOI: { code: 'GOI', label: 'Government of India Company', status: 'verified' },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit License Company (Section 8)',
    status: 'verified',
  },
  OPC: { code: 'OPC', label: 'One Person Company', status: 'verified' },
  PLC: { code: 'PLC', label: 'Public Limited Company', status: 'verified' },
  PTC: { code: 'PTC', label: 'Private Limited Company', status: 'verified' },
  SGC: { code: 'SGC', label: 'State Government Company', status: 'verified' },
  ULL: {
    code: 'ULL',
    label: 'Public Company with Unlimited Liability',
    status: 'verified',
  },
  ULT: {
    code: 'ULT',
    label: 'Private Company with Unlimited Liability',
    status: 'verified',
  },
}

/**
 * Reserved for confirmed legacy company classification codes once verified
 * against authoritative MCA documentation in /research.
 */
export const HISTORICAL_CLASSIFICATION_CODES: LookupTable = {}

/**
 * Unconfirmed company classification codes seen in third-party guides.
 * Not silently treated as verified valid codes.
 */
export const UNCONFIRMED_CLASSIFICATION_CODES: LookupTable = {
  ULC: {
    code: 'ULC',
    label: 'Public Company with Unlimited Liability (unconfirmed alias)',
    status: 'unconfirmed',
    successorCode: 'ULL',
    notes:
      'Cited in some third-party sources instead of ULL; not verified against authoritative MCA code lists.',
  },
}

/**
 * Combined company classification lookup table preserving each entry's status tag.
 */
export const COMPANY_CLASSIFICATION_CODES: LookupTable = {
  ...VERIFIED_CLASSIFICATION_CODES,
  ...HISTORICAL_CLASSIFICATION_CODES,
  ...UNCONFIRMED_CLASSIFICATION_CODES,
}

/**
 * Grouped lookup tables exported for general inspection and compatibility.
 */
export const CLASSIFICATION_TABLES: Readonly<Record<string, LookupTable>> = {
  listingStatus: LISTING_STATUS_CODES,
  companyType: COMPANY_CLASSIFICATION_CODES,
}

export function lookupListingStatus(code: string): LookupEntry | null {
  const normalized = code.toUpperCase()
  return Object.prototype.hasOwnProperty.call(LISTING_STATUS_CODES, normalized)
    ? LISTING_STATUS_CODES[normalized]
    : null
}

export function lookupClassificationCode(code: string): LookupEntry | null {
  const normalized = code.toUpperCase()
  return Object.prototype.hasOwnProperty.call(COMPANY_CLASSIFICATION_CODES, normalized)
    ? COMPANY_CLASSIFICATION_CODES[normalized]
    : null
}
