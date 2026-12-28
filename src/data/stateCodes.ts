import type { LookupEntry, LookupTable } from './types'

const VERIFIED_DATE = '2026-12-28'
const STANDARD_SOURCE =
  'Standard MCA CIN state code list widely replicated across Indian corporate compliance references (direct mca.gov.in code table not bundled in repo).'
const RESTRUCTURING_THIRD_PARTY_SOURCE =
  'Third-party Indian corporate compliance sources reporting on the 16 Feb 2026 RoC restructuring; direct official MCA CIN code specification not verified in this repo.'

/**
 * Established 2-character state/UT jurisdiction codes used in Indian CINs
 * (positions 7–8, 1-indexed). No year-based restrictions are imposed.
 */
export const VERIFIED_STATE_CODES: LookupTable = {
  AN: {
    code: 'AN',
    label: 'Andaman and Nicobar Islands',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  AP: {
    code: 'AP',
    label: 'Andhra Pradesh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  AR: {
    code: 'AR',
    label: 'Arunachal Pradesh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  AS: {
    code: 'AS',
    label: 'Assam',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  BR: {
    code: 'BR',
    label: 'Bihar',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  CH: {
    code: 'CH',
    label: 'Chandigarh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  CT: {
    code: 'CT',
    label: 'Chhattisgarh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes: 'Standard CIN code for Chhattisgarh (distinct from GST/common abbreviation CG).',
  },
  DL: {
    code: 'DL',
    label: 'Delhi',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  GA: {
    code: 'GA',
    label: 'Goa',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  GJ: {
    code: 'GJ',
    label: 'Gujarat',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  HP: {
    code: 'HP',
    label: 'Himachal Pradesh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  HR: {
    code: 'HR',
    label: 'Haryana',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  JH: {
    code: 'JH',
    label: 'Jharkhand',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  JK: {
    code: 'JK',
    label: 'Jammu and Kashmir',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  KA: {
    code: 'KA',
    label: 'Karnataka',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  KL: {
    code: 'KL',
    label: 'Kerala',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  LD: {
    code: 'LD',
    label: 'Lakshadweep',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  MH: {
    code: 'MH',
    label: 'Maharashtra',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  ML: {
    code: 'ML',
    label: 'Meghalaya',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  MN: {
    code: 'MN',
    label: 'Manipur',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  MP: {
    code: 'MP',
    label: 'Madhya Pradesh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  MZ: {
    code: 'MZ',
    label: 'Mizoram',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  NL: {
    code: 'NL',
    label: 'Nagaland',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  OD: {
    code: 'OD',
    label: 'Odisha',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  PB: {
    code: 'PB',
    label: 'Punjab',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  PY: {
    code: 'PY',
    label: 'Puducherry',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  RJ: {
    code: 'RJ',
    label: 'Rajasthan',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  SK: {
    code: 'SK',
    label: 'Sikkim',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  TN: {
    code: 'TN',
    label: 'Tamil Nadu',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  TR: {
    code: 'TR',
    label: 'Tripura',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  TS: {
    code: 'TS',
    label: 'Telangana',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Widely used in Telangana CIN records alongside historical/alternate code TG. No year-based rule is enforced.',
  },
  UP: {
    code: 'UP',
    label: 'Uttar Pradesh',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  UT: {
    code: 'UT',
    label: 'Uttarakhand',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
  WB: {
    code: 'WB',
    label: 'West Bengal',
    status: 'verified',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
  },
}

/**
 * Historical or sub-jurisdiction codes observed in legacy/existing CIN records.
 * Structurally valid; emits a warning recommending verification against official
 * MCA records. No year-based rules are enforced.
 */
export const HISTORICAL_STATE_CODES: LookupTable = {
  DD: {
    code: 'DD',
    label: 'Daman and Diu',
    status: 'historical',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Merged with Dadra and Nagar Haveli in 2020 into one Union Territory; retained in legacy CIN records. No year-based rule is enforced.',
  },
  DN: {
    code: 'DN',
    label: 'Dadra and Nagar Haveli',
    status: 'historical',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Merged with Daman and Diu in 2020 into one Union Territory; retained in legacy CIN records. No year-based rule is enforced.',
  },
  OR: {
    code: 'OR',
    label: 'Odisha (Legacy: Orissa)',
    status: 'historical',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    successorCode: 'OD',
    notes: 'Legacy code observed prior to OD. No year-based rule is enforced.',
  },
  PN: {
    code: 'PN',
    label: 'Maharashtra (RoC Pune)',
    status: 'historical',
    evidenceType: 'third_party_only',
    source:
      'Third-party MCA CIN reference guides documenting RoC Pune sub-jurisdiction codes.',
    lastVerified: VERIFIED_DATE,
    notes:
      'Sub-jurisdiction code reported for RoC Pune alongside MH. Verify against official MCA master data; no year-based rule is enforced.',
  },
  TG: {
    code: 'TG',
    label: 'Telangana',
    status: 'historical',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    successorCode: 'TS',
    notes:
      'Both TG and TS appear in Telangana CIN records; verify against official certificate/master data. No year-based rule is enforced.',
  },
  TZ: {
    code: 'TZ',
    label: 'Tamil Nadu (RoC Coimbatore)',
    status: 'historical',
    evidenceType: 'third_party_only',
    source:
      'Third-party MCA CIN reference guides documenting RoC Coimbatore sub-jurisdiction codes.',
    lastVerified: VERIFIED_DATE,
    notes:
      'Sub-jurisdiction code reported for RoC Coimbatore alongside TN. Verify against official MCA master data; no year-based rule is enforced.',
  },
  UA: {
    code: 'UA',
    label: 'Uttarakhand (Legacy: Uttaranchal)',
    status: 'historical',
    evidenceType: 'official_secondary',
    source: STANDARD_SOURCE,
    lastVerified: VERIFIED_DATE,
    successorCode: 'UT',
    notes: 'Former code observed before UT. No year-based rule is enforced.',
  },
  UR: {
    code: 'UR',
    label: 'Uttarakhand (Legacy)',
    status: 'historical',
    evidenceType: 'third_party_only',
    source: 'Third-party MCA CIN reference guides listing legacy Uttarakhand codes.',
    lastVerified: VERIFIED_DATE,
    successorCode: 'UT',
    notes:
      'Legacy code reported in older Uttarakhand CIN records prior to UT. Verify against official MCA master data.',
  },
}

/**
 * Provisional codes reported by third-party sources where direct official MCA
 * CIN specification evidence is incomplete. Accepted structurally with a warning
 * rather than hard-rejected.
 */
export const PROVISIONAL_STATE_CODES: LookupTable = {
  DC: {
    code: 'DC',
    label: 'Delhi-II (provisional RoC restructuring code)',
    status: 'provisional',
    evidenceType: 'third_party_only',
    source: RESTRUCTURING_THIRD_PARTY_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Third-party sources associate DC with ROC Delhi-II after the 16 Feb 2026 restructuring. Not officially confirmed via bundled MCA specification; no year-based rule is enforced.',
  },
  LA: {
    code: 'LA',
    label: 'Ladakh (provisional)',
    status: 'provisional',
    evidenceType: 'third_party_only',
    source:
      'Third-party Indian corporate compliance references mapping UT Ladakh under RoC Jammu.',
    lastVerified: VERIFIED_DATE,
    notes:
      'Reported for Union Territory of Ladakh; direct official MCA CIN table not verified in this repo.',
  },
  ME: {
    code: 'ME',
    label: 'Maharashtra / Nagpur (provisional RoC restructuring code)',
    status: 'provisional',
    evidenceType: 'third_party_only',
    source: RESTRUCTURING_THIRD_PARTY_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Third-party sources associate ME with ROC Nagpur after the 16 Feb 2026 restructuring. Not officially confirmed via bundled MCA specification; no year-based rule is enforced.',
  },
  MR: {
    code: 'MR',
    label: 'Maharashtra / Mumbai-II (provisional RoC restructuring code)',
    status: 'provisional',
    evidenceType: 'third_party_only',
    source: RESTRUCTURING_THIRD_PARTY_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Third-party sources associate MR with ROC Mumbai-II after the 16 Feb 2026 restructuring. Not officially confirmed via bundled MCA specification; no year-based rule is enforced.',
  },
  UW: {
    code: 'UW',
    label: 'Uttar Pradesh / Noida (provisional RoC restructuring code)',
    status: 'provisional',
    evidenceType: 'third_party_only',
    source: RESTRUCTURING_THIRD_PARTY_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Third-party sources associate UW with ROC Noida after the 16 Feb 2026 restructuring. Not officially confirmed via bundled MCA specification; no year-based rule is enforced.',
  },
  WR: {
    code: 'WR',
    label: 'West Bengal / Kolkata-II (provisional RoC restructuring code)',
    status: 'provisional',
    evidenceType: 'third_party_only',
    source: RESTRUCTURING_THIRD_PARTY_SOURCE,
    lastVerified: VERIFIED_DATE,
    notes:
      'Third-party sources associate WR with ROC Kolkata-II after the 16 Feb 2026 restructuring. Not officially confirmed via bundled MCA specification; no year-based rule is enforced.',
  },
}

/**
 * Unconfirmed aliases cited informally (distinct from established CIN codes).
 * Structurally valid 21-char CINs using these remain structurally valid, but are
 * flagged as unconfirmed (not recognized as valid CIN codes).
 */
export const UNCONFIRMED_STATE_CODES: LookupTable = {
  CG: {
    code: 'CG',
    label: 'Chhattisgarh (unconfirmed alias)',
    status: 'unconfirmed',
    evidenceType: 'third_party_only',
    source:
      'Informal/GST state abbreviation guides; standard CIN references consistently list CT for Chhattisgarh.',
    lastVerified: VERIFIED_DATE,
    successorCode: 'CT',
    notes:
      'Not confirmed as an official MCA CIN code (CT is the standard CIN code for Chhattisgarh).',
  },
}

/**
 * Combined jurisdiction lookup table preserving each entry's status tag.
 */
export const STATE_CODES: LookupTable = {
  ...VERIFIED_STATE_CODES,
  ...HISTORICAL_STATE_CODES,
  ...PROVISIONAL_STATE_CODES,
  ...UNCONFIRMED_STATE_CODES,
}

export function lookupStateCode(code: string): LookupEntry | null {
  const normalized = code.replace(/[a-z]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 32),
  )
  return Object.prototype.hasOwnProperty.call(STATE_CODES, normalized)
    ? STATE_CODES[normalized]
    : null
}
