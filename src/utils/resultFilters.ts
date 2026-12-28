import type { BatchEntry } from '../engine'

export type TypeFilter = 'all' | 'CIN' | 'LLPIN' | 'unknown'

export type StatusFilter =
  | 'all'
  | 'structurally_valid'
  | 'structurally_invalid'
  | 'recognized'
  | 'historical'
  | 'provisional'
  | 'unrecognized_code'
  | 'needs_review'
  | 'duplicates'
  | 'warnings'

export interface BatchFilterCriteria {
  readonly query: string
  readonly type: TypeFilter
  readonly status: StatusFilter
}

function entryMatchesSearch(entry: BatchEntry, query: string): boolean {
  if (!entry.result) {
    return false
  }

  const haystack: string[] = [
    String(entry.lineNumber),
    entry.raw,
    entry.result.normalized,
    entry.result.kind ?? 'unrecognized',
    entry.result.recognitionStatus,
    entry.isDuplicate ? 'duplicate' : '',
    ...entry.result.issues.map((issue) => `${issue.code} ${issue.message}`),
  ]

  if (entry.result.kind === 'CIN' && entry.result.metadata) {
    const meta = entry.result.metadata
    haystack.push(
      meta.listingStatus,
      meta.listingStatusLabel ?? '',
      meta.nicCode,
      meta.stateCode,
      meta.stateLabel ?? '',
      meta.incorporationYear,
      meta.companyType,
      meta.companyTypeLabel ?? '',
      meta.registrationNumber,
    )
  } else if (entry.result.kind === 'LLPIN' && entry.result.metadata) {
    const meta = entry.result.metadata
    haystack.push(meta.prefix, meta.serialNumber, meta.canonicalFormat)
  }

  return haystack.join(' ').toLowerCase().includes(query)
}

/**
 * Filters non-empty batch entries using case-insensitive search, identifier type,
 * and structural/recognition status filters.
 */
export function filterBatchEntries(
  entries: readonly BatchEntry[],
  criteria: BatchFilterCriteria,
): readonly BatchEntry[] {
  const normalizedQuery = criteria.query.trim().toLowerCase()

  return entries.filter((entry) => {
    if (entry.isEmpty || !entry.result) {
      return false
    }

    const { result } = entry

    if (criteria.type === 'CIN' && result.kind !== 'CIN') {
      return false
    }
    if (criteria.type === 'LLPIN' && result.kind !== 'LLPIN') {
      return false
    }
    if (criteria.type === 'unknown' && result.kind !== null) {
      return false
    }

    switch (criteria.status) {
      case 'all':
        break
      case 'structurally_valid':
        if (!result.isStructurallyValid) return false
        break
      case 'structurally_invalid':
        if (result.isStructurallyValid) return false
        break
      case 'recognized':
        if (result.recognitionStatus !== 'recognized') return false
        break
      case 'historical':
        if (result.recognitionStatus !== 'historical') return false
        break
      case 'provisional':
        if (result.recognitionStatus !== 'provisional') return false
        break
      case 'unrecognized_code':
        if (
          !result.isStructurallyValid ||
          (result.recognitionStatus !== 'unconfirmed' &&
            result.recognitionStatus !== 'unknown')
        ) {
          return false
        }
        break
      case 'needs_review': {
        const isNeedsReview =
          result.isStructurallyValid &&
          (result.recognitionStatus === 'provisional' ||
            result.recognitionStatus === 'unconfirmed' ||
            result.recognitionStatus === 'unknown')
        if (!isNeedsReview) return false
        break
      }
      case 'duplicates':
        if (!entry.isDuplicate) return false
        break
      case 'warnings':
        if (result.warnings.length === 0) return false
        break
    }

    if (normalizedQuery.length > 0 && !entryMatchesSearch(entry, normalizedQuery)) {
      return false
    }

    return true
  })
}
