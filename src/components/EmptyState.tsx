import { FileSearch, FileText } from 'lucide-react'

interface EmptyStateProps {
  readonly onLoadSample: () => void
}

export function EmptyState({ onLoadSample }: EmptyStateProps) {
  return (
    <section className="panel empty-state" aria-label="No validation results yet">
      <div className="empty-state-icon" aria-hidden="true">
        <FileSearch size={24} strokeWidth={1.8} />
      </div>
      <h2>Ready to validate your list</h2>
      <p>
        Paste one or more Indian CIN or LLPIN identifiers above and select{' '}
        <strong>Validate</strong> to inspect structural validity, extracted fields,
        recognition status, duplicates, and warnings.
      </p>
      <button type="button" className="btn btn-secondary" onClick={onLoadSample}>
        <FileText size={16} aria-hidden="true" />
        <span>Load synthetic sample batch</span>
      </button>
    </section>
  )
}
