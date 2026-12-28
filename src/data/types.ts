/**
 * Contracts for static reference lookup data.
 * Entries explicitly separate verified, historical, and unconfirmed statuses
 * so unknown or unverified codes are never silently treated as valid.
 */

export type LookupStatus = 'verified' | 'historical' | 'unconfirmed'

export interface LookupEntry {
  readonly code: string
  readonly label: string
  readonly status: LookupStatus
  readonly notes?: string
  readonly successorCode?: string
}

export type LookupTable = Readonly<Record<string, LookupEntry>>
