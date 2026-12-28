/**
 * Contracts for static reference lookup data.
 * Entries explicitly track verification status, evidence source type, and
 * verification date so third-party notes are never presented as official
 * MCA confirmation.
 */

export type LookupStatus = 'verified' | 'historical' | 'provisional' | 'unconfirmed'

export type EvidenceSourceType =
  | 'official_mca'
  | 'official_secondary'
  | 'third_party_only'
  | 'unverified'

export interface LookupEntry {
  readonly code: string
  readonly label: string
  readonly status: LookupStatus
  readonly evidenceType: EvidenceSourceType
  readonly source: string
  readonly lastVerified: string
  readonly notes?: string
  readonly successorCode?: string
}

export type LookupTable = Readonly<Record<string, LookupEntry>>
