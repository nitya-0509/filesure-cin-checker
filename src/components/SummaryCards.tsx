import { AlertTriangle, CheckCircle2, Hash, XCircle } from 'lucide-react'
import type { BatchValidationSummary } from '../engine'

interface SummaryCardsProps {
  readonly summary: BatchValidationSummary
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const needsReviewCount = summary.provisionalCount + summary.unrecognizedCodeCount

  const cards = [
    {
      id: 'total',
      label: 'Total identifiers',
      value: summary.nonEmptyLines,
      meta: `${summary.cinCount} CIN · ${summary.llpinCount} LLPIN${
        summary.unknownCount > 0 ? ` · ${summary.unknownCount} unrecognized` : ''
      }`,
      secondaryMeta:
        summary.emptyLines > 0 || summary.duplicateCount > 0
          ? `${summary.emptyLines} empty excluded · ${summary.duplicateCount} ${
              summary.duplicateCount === 1 ? 'duplicate' : 'duplicates'
            }`
          : 'No empty lines or duplicates',
      tone: 'neutral' as const,
      icon: Hash,
    },
    {
      id: 'structurally-valid',
      label: 'Structurally valid',
      value: summary.structurallyValidCount,
      meta: `${summary.recognizedCount} recognized · ${summary.historicalCount} historical`,
      secondaryMeta:
        summary.provisionalCount > 0
          ? `${summary.provisionalCount} provisional (third-party evidence)`
          : 'Format conforms to CIN / LLPIN rules',
      tone: 'success' as const,
      icon: CheckCircle2,
    },
    {
      id: 'structurally-invalid',
      label: 'Structurally invalid',
      value: summary.structurallyInvalidCount,
      meta:
        summary.structurallyInvalidCount === 0
          ? 'No malformed identifiers'
          : 'Format, character, length, or date error',
      secondaryMeta: `${summary.warningCount} ${
        summary.warningCount === 1 ? 'entry' : 'entries'
      } with warnings`,
      tone: 'error' as const,
      icon: XCircle,
    },
    {
      id: 'needs-review',
      label: 'Needs review / unrecognized',
      value: needsReviewCount,
      meta: `${summary.provisionalCount} provisional · ${summary.unrecognizedCodeCount} unconfirmed/unknown`,
      secondaryMeta:
        summary.historicalCount > 0
          ? `Plus ${summary.historicalCount} historical code${
              summary.historicalCount === 1 ? '' : 's'
            } with warning`
          : 'Includes provisional, unconfirmed & unknown codes',
      tone: 'warning' as const,
      icon: AlertTriangle,
    },
  ]

  return (
    <section className="summary-grid" aria-label="Validation summary">
      {cards.map(({ id, label, value, meta, secondaryMeta, tone, icon: Icon }) => (
        <article key={id} className={`summary-card summary-card-${tone}`}>
          <div className="summary-card-top">
            <span className="summary-card-label">{label}</span>
            <Icon size={17} className="summary-card-icon" aria-hidden="true" />
          </div>
          <p className="summary-card-value">{value.toLocaleString()}</p>
          <p className="summary-card-meta">{meta}</p>
          <p className="summary-card-secondary">{secondaryMeta}</p>
        </article>
      ))}
    </section>
  )
}
