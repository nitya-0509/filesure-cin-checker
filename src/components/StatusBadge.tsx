import type { IdentifierKind, RecognitionStatus } from '../engine'

export function KindBadge({ kind }: { readonly kind: IdentifierKind | null }) {
  if (kind === 'CIN') {
    return <span className="badge badge-type-cin">CIN</span>
  }
  if (kind === 'LLPIN') {
    return <span className="badge badge-type-llpin">LLPIN</span>
  }
  return <span className="badge badge-neutral">Unknown</span>
}

export function StructuralValidityBadge({
  isStructurallyValid,
}: {
  readonly isStructurallyValid: boolean
}) {
  return isStructurallyValid ? (
    <span className="badge badge-success">Structurally valid</span>
  ) : (
    <span className="badge badge-error">Structurally invalid</span>
  )
}

const RECOGNITION_LABELS: Readonly<Record<RecognitionStatus, string>> = {
  recognized: 'Recognized',
  historical: 'Historical',
  provisional: 'Provisional',
  unconfirmed: 'Unconfirmed',
  unknown: 'Unknown',
  not_applicable: 'N/A',
}

const RECOGNITION_CLASSES: Readonly<Record<RecognitionStatus, string>> = {
  recognized: 'badge-success',
  historical: 'badge-historical',
  provisional: 'badge-provisional',
  unconfirmed: 'badge-warning',
  unknown: 'badge-warning',
  not_applicable: 'badge-neutral',
}

export function RecognitionBadge({ status }: { readonly status: RecognitionStatus }) {
  return (
    <span className={`badge ${RECOGNITION_CLASSES[status]}`}>
      {RECOGNITION_LABELS[status]}
    </span>
  )
}

export function DuplicateBadge({ duplicateOfLine }: { readonly duplicateOfLine: number }) {
  return <span className="badge badge-duplicate">Duplicate of #{duplicateOfLine}</span>
}
