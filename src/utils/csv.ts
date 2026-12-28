import type { BatchEntry } from '../engine'

const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]|^ +[=+\-@]/

/**
 * Escapes a value per RFC 4180 and neutralizes spreadsheet formula-injection
 * prefixes so untrusted pasted lines are safe to open in Excel/Sheets.
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return ''
  }

  let text = String(value)
  if (FORMULA_PREFIX_PATTERN.test(text)) {
    text = `'${text}`
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }

  return text
}

const CSV_HEADERS = [
  'Line Number',
  'Original Input',
  'Identifier Type',
  'Normalized Identifier',
  'Duplicate',
  'Duplicate Of Line',
  'Structural Validity',
  'Recognition Status',
  'MCA Verification Status',
  'Listing Status',
  'NIC Code',
  'Jurisdiction Code',
  'Jurisdiction Label',
  'Jurisdiction Status',
  'Incorporation Year',
  'Classification Code',
  'Classification Label',
  'Classification Status',
  'Registration Number',
  'LLPIN Prefix',
  'LLPIN Serial',
  'Errors',
  'Warnings',
] as const

/**
 * Serializes non-empty batch validation entries to RFC 4180 CSV text.
 */
export function batchEntriesToCsv(entries: readonly BatchEntry[]): string {
  const rows: string[] = [CSV_HEADERS.map(escapeCsvCell).join(',')]

  for (const entry of entries) {
    if (entry.isEmpty || !entry.result) {
      continue
    }

    const { result } = entry
    const cinMeta = result.kind === 'CIN' ? result.metadata : null
    const llpinMeta = result.kind === 'LLPIN' ? result.metadata : null

    const errorsText = result.errors.map((issue) => `${issue.code}: ${issue.message}`).join(' | ')
    const warningsText = result.warnings
      .map((issue) => `${issue.code}: ${issue.message}`)
      .join(' | ')

    const cells: readonly (string | number | boolean | null | undefined)[] = [
      entry.lineNumber,
      entry.raw,
      result.kind ?? 'Unrecognized',
      result.normalized,
      entry.isDuplicate ? 'Yes' : 'No',
      entry.duplicateOfLine,
      result.isStructurallyValid ? 'Valid' : 'Invalid',
      result.recognitionStatus,
      result.verificationStatus,
      cinMeta
        ? cinMeta.listingStatusLabel
          ? `${cinMeta.listingStatus} (${cinMeta.listingStatusLabel})`
          : cinMeta.listingStatus
        : '',
      cinMeta?.nicCode ?? '',
      cinMeta?.stateCode ?? '',
      cinMeta?.stateLabel ?? '',
      cinMeta?.stateStatus ?? '',
      cinMeta?.incorporationYear ?? '',
      cinMeta?.companyType ?? '',
      cinMeta?.companyTypeLabel ?? '',
      cinMeta?.companyTypeStatus ?? '',
      cinMeta?.registrationNumber ?? '',
      llpinMeta?.prefix ?? '',
      llpinMeta?.serialNumber ?? '',
      errorsText,
      warningsText,
    ]

    rows.push(cells.map(escapeCsvCell).join(','))
  }

  return rows.join('\r\n')
}
