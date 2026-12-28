import type { LookupEntry, LookupTable } from './types'

const VERIFIED_DATE = '2026-12-28'
const STANDARD_SOURCE =
  'Standard MCA CIN classification list widely replicated across Indian corporate compliance references (direct mca.gov.in code table not bundled in repo).'

/**
 * Verified CIN listing status prefixes (position 1).
 */
export const LISTING_STATUS_CODES: LookupTable = {
  L: {
    code: 'L',
    label: 'Listed',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  U: {
    code: 'U',
    label: 'Unlisted',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
}

/**
 * Verified 3-character CIN company classification codes (positions 13–15, 1-indexed).
 */
export const VERIFIED_CLASSIFICATION_CODES: LookupTable = {
  FLC: {
    code: 'FLC',
    label: 'Financial Lease Company (Public)',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  GAP: {
    code: 'GAP',
    label: 'General Association - Public',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  GAT: {
    code: 'GAT',
    label: 'General Association - Private',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit License Company (Section 8)',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  ULL: {
    code: 'ULL',
    label: 'Public Company with Unlimited Liability',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  ULT: {
    code: 'ULT',
    label: 'Private Company with Unlimited Liability',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
}

/**
 * Reserved for confirmed legacy company classification codes once verified
 * against official MCA documentation in /research.
 */
export const HISTORICAL_CLASSIFICATION_CODES: LookupTable = {}

/**
 * Reserved for provisional company classification codes backed by incomplete
 * third-party evidence.
 */
export const PROVISIONAL_CLASSIFICATION_CODES: LookupTable = {}

/**
 * Unconfirmed company classification codes seen in third-party guides.
 * Structurally valid 21-char CINs using these remain structurally valid, but are
 * flagged as unconfirmed rather than silently recognized as verified.
 */
export const UNCONFIRMED_CLASSIFICATION_CODES: LookupTable = {
  ULC: {
    code: 'ULC',
    label: 'Public Company with Unlimited Liability (unconfirmed alias)',
    status: 'unconfirmed',
    evidenceType: 'third_party_only',
    source:
      'Cited in select third-party articles instead of ULL; not verified against authoritative MCA code lists.',
    lastVerified: VERIFIED_DATE,
    successorCode: 'ULL',
    notes:
      'May be a third-party alias/typo for ULL. Verify against official MCA master data.',
  },
}

/**
 * Combined company classification lookup table preserving each entry's status tag.
 */
export const COMPANY_CLASSIFICATION_CODES: LookupTable = {
  ...VERIFIED_CLASSIFICATION_CODES,
  ...HISTORICAL_CLASSIFICATION_CODES,
  ...PROVISIONAL_CLASSIFICATION_CODES,
  ...UNCONFIRMED_CLASSIFICATION_CODES,
}

/**
 * Grouped lookup tables exported for general inspection and compatibility.
 */
export const CLASSIFICATION_TABLES: Readonly<Record<string, LookupTable>> = {
  listingStatus: LISTING_STATUS_CODES,
  companyType: COMPANY_CLASSIFICATION_CODES,
}

function toAsciiKey(code: string): string {
  return code.replace(/[a-z]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 32))
}

export function lookupListingStatus(code: string): LookupEntry | null {
  const normalized = toAsciiKey(code)
  return Object.prototype.hasOwnProperty.call(LISTING_STATUS_CODES, normalized)
    ? LISTING_STATUS_CODES[normalized]
    : null
}

export function lookupClassificationCode(code: string): LookupEntry | null {
  const normalized = toAsciiKey(code)
  return Object.prototype.hasOwnProperty.call(COMPANY_CLASSIFICATION_CODES, normalized)
    ? COMPANY_CLASSIFICATION_CODES[normalized]
    : null
}
