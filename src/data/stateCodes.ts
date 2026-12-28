import type { LookupEntry, LookupTable } from './types'

/**
 * Verified 2-character state/UT/RoC jurisdiction codes used in Indian CINs
 * (positions 7–8, 1-indexed).
 *
 * Source notes:
 * - Cross-checked against standard MCA CIN jurisdiction references.
 * - research/CIN-LLPIN-Format-Research.md was not present in the workspace
 *   during Milestone 2 implementation; entries are conservatively partitioned.
 */
export const VERIFIED_STATE_CODES: LookupTable = {
  AN: { code: 'AN', label: 'Andaman and Nicobar Islands', status: 'verified' },
  AP: { code: 'AP', label: 'Andhra Pradesh', status: 'verified' },
  AR: { code: 'AR', label: 'Arunachal Pradesh', status: 'verified' },
  AS: { code: 'AS', label: 'Assam', status: 'verified' },
  BR: { code: 'BR', label: 'Bihar', status: 'verified' },
  CH: { code: 'CH', label: 'Chandigarh', status: 'verified' },
  CT: {
    code: 'CT',
    label: 'Chhattisgarh',
    status: 'verified',
    notes: 'Official CIN code for Chhattisgarh (distinct from GST abbreviation CG).',
  },
  DL: { code: 'DL', label: 'Delhi', status: 'verified' },
  GA: { code: 'GA', label: 'Goa', status: 'verified' },
  GJ: { code: 'GJ', label: 'Gujarat', status: 'verified' },
  HP: { code: 'HP', label: 'Himachal Pradesh', status: 'verified' },
  HR: { code: 'HR', label: 'Haryana', status: 'verified' },
  JH: { code: 'JH', label: 'Jharkhand', status: 'verified' },
  JK: { code: 'JK', label: 'Jammu and Kashmir', status: 'verified' },
  KA: { code: 'KA', label: 'Karnataka', status: 'verified' },
  KL: { code: 'KL', label: 'Kerala', status: 'verified' },
  LA: {
    code: 'LA',
    label: 'Ladakh',
    status: 'verified',
    notes: 'Union Territory administered via RoC Jammu.',
  },
  LD: { code: 'LD', label: 'Lakshadweep', status: 'verified' },
  MH: { code: 'MH', label: 'Maharashtra', status: 'verified' },
  ML: { code: 'ML', label: 'Meghalaya', status: 'verified' },
  MN: { code: 'MN', label: 'Manipur', status: 'verified' },
  MP: { code: 'MP', label: 'Madhya Pradesh', status: 'verified' },
  MZ: { code: 'MZ', label: 'Mizoram', status: 'verified' },
  NL: { code: 'NL', label: 'Nagaland', status: 'verified' },
  OD: { code: 'OD', label: 'Odisha', status: 'verified' },
  PB: { code: 'PB', label: 'Punjab', status: 'verified' },
  PY: { code: 'PY', label: 'Puducherry', status: 'verified' },
  RJ: { code: 'RJ', label: 'Rajasthan', status: 'verified' },
  SK: { code: 'SK', label: 'Sikkim', status: 'verified' },
  TN: { code: 'TN', label: 'Tamil Nadu', status: 'verified' },
  TR: { code: 'TR', label: 'Tripura', status: 'verified' },
  TS: { code: 'TS', label: 'Telangana', status: 'verified' },
  UP: { code: 'UP', label: 'Uttar Pradesh', status: 'verified' },
  UT: { code: 'UT', label: 'Uttarakhand', status: 'verified' },
  WB: { code: 'WB', label: 'West Bengal', status: 'verified' },
}

/**
 * Historical or sub-jurisdiction codes observed in legacy/existing CIN records.
 * Structurally accepted with a warning recommending manual verification.
 */
export const HISTORICAL_STATE_CODES: LookupTable = {
  DD: {
    code: 'DD',
    label: 'Daman and Diu',
    status: 'historical',
    notes:
      'Merged with Dadra and Nagar Haveli in 2020 into a single Union Territory; retained for legacy CINs.',
  },
  DN: {
    code: 'DN',
    label: 'Dadra and Nagar Haveli',
    status: 'historical',
    notes:
      'Merged with Daman and Diu in 2020 into a single Union Territory; retained for legacy CINs.',
  },
  OR: {
    code: 'OR',
    label: 'Odisha (Legacy: Orissa)',
    status: 'historical',
    successorCode: 'OD',
    notes: 'Legacy code used prior to the transition to OD.',
  },
  PN: {
    code: 'PN',
    label: 'Maharashtra (RoC Pune)',
    status: 'historical',
    notes: 'Sub-jurisdiction code seen in CINs registered under RoC Pune alongside MH.',
  },
  TG: {
    code: 'TG',
    label: 'Telangana',
    status: 'historical',
    successorCode: 'TS',
    notes:
      'Both TG and TS appear in MCA records for Telangana; verify against the official certificate/master data.',
  },
  TZ: {
    code: 'TZ',
    label: 'Tamil Nadu (RoC Coimbatore)',
    status: 'historical',
    notes: 'Sub-jurisdiction code seen in CINs registered under RoC Coimbatore alongside TN.',
  },
  UA: {
    code: 'UA',
    label: 'Uttarakhand (Legacy: Uttaranchal)',
    status: 'historical',
    successorCode: 'UT',
    notes: 'Former code used before Uttarakhand adopted UT.',
  },
  UR: {
    code: 'UR',
    label: 'Uttarakhand (Legacy)',
    status: 'historical',
    successorCode: 'UT',
    notes: 'Legacy code observed in older Uttarakhand CIN records prior to UT.',
  },
}

/**
 * Unconfirmed codes referenced in third-party commentary or informal lists.
 * IMPORTANT: The 2026 RoC restructuring does not by itself establish DC, UW,
 * MR, ME, or WR as official MCA CIN state codes. These entries are NOT treated
 * as verified or silently accepted as valid.
 */
export const UNCONFIRMED_STATE_CODES: LookupTable = {
  CG: {
    code: 'CG',
    label: 'Chhattisgarh (unconfirmed alias)',
    status: 'unconfirmed',
    successorCode: 'CT',
    notes:
      'Common/GST abbreviation for Chhattisgarh, not verified as an official MCA CIN code (expected CIN code is CT).',
  },
  DC: {
    code: 'DC',
    label: 'Delhi (unconfirmed RoC split code)',
    status: 'unconfirmed',
    notes:
      'Cited in third-party sources regarding 2026 RoC restructuring; not verified as an official MCA CIN state code.',
  },
  ME: {
    code: 'ME',
    label: 'Maharashtra / Nagpur (unconfirmed RoC split code)',
    status: 'unconfirmed',
    notes:
      'Cited in third-party sources regarding 2026 RoC restructuring; not verified as an official MCA CIN state code.',
  },
  MR: {
    code: 'MR',
    label: 'Maharashtra / Mumbai-II (unconfirmed RoC split code)',
    status: 'unconfirmed',
    notes:
      'Cited in third-party sources regarding 2026 RoC restructuring; not verified as an official MCA CIN state code.',
  },
  UW: {
    code: 'UW',
    label: 'Uttar Pradesh / Noida (unconfirmed RoC split code)',
    status: 'unconfirmed',
    notes:
      'Cited in third-party sources regarding 2026 RoC restructuring; not verified as an official MCA CIN state code.',
  },
  WR: {
    code: 'WR',
    label: 'West Bengal / Kolkata-II (unconfirmed RoC split code)',
    status: 'unconfirmed',
    notes:
      'Cited in third-party sources regarding 2026 RoC restructuring; not verified as an official MCA CIN state code.',
  },
}

/**
 * Combined jurisdiction lookup table preserving each entry's status tag.
 */
export const STATE_CODES: LookupTable = {
  ...VERIFIED_STATE_CODES,
  ...HISTORICAL_STATE_CODES,
  ...UNCONFIRMED_STATE_CODES,
}

export function lookupStateCode(code: string): LookupEntry | null {
  const normalized = code.toUpperCase()
  return Object.prototype.hasOwnProperty.call(STATE_CODES, normalized)
    ? STATE_CODES[normalized]
    : null
}
