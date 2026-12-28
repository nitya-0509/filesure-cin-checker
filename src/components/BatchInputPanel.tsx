import { AlertCircle, CheckCheck, FileText, Trash2 } from 'lucide-react'

interface BatchInputPanelProps {
  readonly value: string
  readonly errorMessage: string | null
  readonly nonEmptyLineCount: number
  readonly onChange: (nextValue: string) => void
  readonly onValidate: () => void
  readonly onLoadSample: () => void
  readonly onClear: () => void
}

export function BatchInputPanel({
  value,
  errorMessage,
  nonEmptyLineCount,
  onChange,
  onValidate,
  onLoadSample,
  onClear,
}: BatchInputPanelProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      onValidate()
    }
  }

  return (
    <section className="panel input-panel" aria-labelledby="batch-input-label">
      <div className="input-panel-header">
        <div>
          <label id="batch-input-label" htmlFor="identifier-input" className="input-label">
            Identifiers to validate
          </label>
          <p id="batch-input-hint" className="input-hint">
            Enter one CIN or LLPIN per line. Blank lines are excluded from counts. Sample
            data uses synthetic identifiers, not real MCA records.
          </p>
        </div>
        <span className="input-meta" aria-live="polite">
          {nonEmptyLineCount.toLocaleString()}{' '}
          {nonEmptyLineCount === 1 ? 'non-empty line' : 'non-empty lines'}
        </span>
      </div>

      <textarea
        id="identifier-input"
        className="identifier-textarea"
        rows={7}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={'L12345MH2020PLC000123\nU62011KA2024PTC000456\nAAA-1234\nAAB9876'}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="characters"
        aria-describedby={
          errorMessage ? 'batch-input-hint batch-input-error' : 'batch-input-hint'
        }
        aria-invalid={errorMessage ? true : undefined}
      />

      {errorMessage && (
        <div id="batch-input-error" className="notice-banner notice-error" role="alert">
          <AlertCircle size={17} className="notice-icon" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="input-actions">
        <div className="input-actions-primary">
          <button type="button" className="btn btn-primary" onClick={onValidate}>
            <CheckCheck size={16} aria-hidden="true" />
            <span>Validate</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onLoadSample}
            title="Load synthetic sample identifiers (not real company records)"
          >
            <FileText size={16} aria-hidden="true" />
            <span>Load Sample</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClear}
            disabled={value.length === 0 && !errorMessage}
          >
            <Trash2 size={16} aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>

        <p className="shortcut-hint">
          Shortcut: <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
        </p>
      </div>
    </section>
  )
}
