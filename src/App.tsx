import { useMemo, useState } from 'react'
import { RotateCcw, ShieldAlert } from 'lucide-react'
import {
  BatchInputPanel,
  EmptyState,
  Header,
  MethodologyModal,
  ResultsCards,
  ResultsTable,
  ResultsToolbar,
  SummaryCards,
} from './components'
import { SYNTHETIC_SAMPLE_BATCH } from './data'
import { validateBatch, type BatchValidationResult } from './engine'
import {
  batchEntriesToCsv,
  filterBatchEntries,
  type StatusFilter,
  type TypeFilter,
} from './utils'
import './App.css'

function countNonEmptyLines(text: string): number {
  if (text.length === 0) {
    return 0
  }
  const lines = text.split(/\r\n|\r|\n/)
  let count = 0
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].trim().length > 0) {
      count += 1
    }
  }
  return count
}

function downloadCsvFile(csvText: string): void {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStamp = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `filesure-validation-results-${dateStamp}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function App() {
  const [rawInput, setRawInput] = useState('')
  const [batchResult, setBatchResult] = useState<BatchValidationResult | null>(null)
  const [inputError, setInputError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false)

  const nonEmptyLineCount = useMemo(() => countNonEmptyLines(rawInput), [rawInput])

  const filteredEntries = useMemo(() => {
    if (!batchResult) {
      return []
    }
    return filterBatchEntries(batchResult.entries, {
      query: searchQuery,
      type: typeFilter,
      status: statusFilter,
    })
  }, [batchResult, searchQuery, typeFilter, statusFilter])

  const runValidation = (inputToValidate: string) => {
    if (countNonEmptyLines(inputToValidate) === 0) {
      setBatchResult(null)
      setInputError('Please enter at least one CIN or LLPIN identifier to validate.')
      return
    }

    try {
      const result = validateBatch(inputToValidate)
      setBatchResult(result)
      setInputError(null)
      setSearchQuery('')
      setTypeFilter('all')
      setStatusFilter('all')
    } catch (error) {
      setBatchResult(null)
      if (error instanceof RangeError) {
        setInputError(
          `${error.message} Please split your list into smaller batches and try again.`,
        )
      } else {
        setInputError(
          'Unable to process the pasted input. Please check the text and try again.',
        )
      }
    }
  }

  const handleValidate = () => {
    runValidation(rawInput)
  }

  const handleLoadSample = () => {
    setRawInput(SYNTHETIC_SAMPLE_BATCH)
    setInputError(null)
  }

  const handleClear = () => {
    setRawInput('')
    setBatchResult(null)
    setInputError(null)
    setSearchQuery('')
    setTypeFilter('all')
    setStatusFilter('all')
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setTypeFilter('all')
    setStatusFilter('all')
  }

  const handleExportCsv = () => {
    if (filteredEntries.length === 0) {
      return
    }
    const csv = batchEntriesToCsv(filteredEntries)
    downloadCsvFile(csv)
  }

  return (
    <div id="top" className="app-layout">
      <Header
        isMethodologyOpen={isMethodologyOpen}
        onOpenMethodology={() => setIsMethodologyOpen(true)}
      />

      <main className="main-content">
        <div className="container">
          <section className="hero-section">
            <p className="hero-eyebrow">India · CIN &amp; LLPIN Structural Validator</p>
            <h1 className="hero-title">Validate Indian Corporate Identifiers.</h1>
            <p className="hero-subtitle">
              Batch-check CIN and LLPIN formatting, extract embedded metadata, detect
              duplicates, and review lookup recognition statuses locally in your browser.
            </p>
          </section>

          <BatchInputPanel
            value={rawInput}
            errorMessage={inputError}
            nonEmptyLineCount={nonEmptyLineCount}
            onChange={(nextValue) => {
              setRawInput(nextValue)
              if (inputError) {
                setInputError(null)
              }
            }}
            onValidate={handleValidate}
            onLoadSample={handleLoadSample}
            onClear={handleClear}
          />

          <div className="notice-banner notice-disclaimer" role="note">
            <ShieldAlert size={17} className="notice-icon" aria-hidden="true" />
            <span>
              <strong>MCA verification not performed:</strong> Results reflect structural
              format and local lookup status only. They do not confirm active registration,
              legal standing, or official MCA approval.
            </span>
          </div>

          {!batchResult ? (
            <EmptyState onLoadSample={handleLoadSample} />
          ) : (
            <section className="results-section" aria-label="Validation results">
              <SummaryCards summary={batchResult.summary} />

              <div className="panel results-panel">
                <ResultsToolbar
                  searchQuery={searchQuery}
                  typeFilter={typeFilter}
                  statusFilter={statusFilter}
                  filteredCount={filteredEntries.length}
                  totalCount={batchResult.summary.nonEmptyLines}
                  onSearchChange={setSearchQuery}
                  onTypeFilterChange={setTypeFilter}
                  onStatusFilterChange={setStatusFilter}
                  onResetFilters={handleResetFilters}
                  onExportCsv={handleExportCsv}
                />

                {filteredEntries.length === 0 ? (
                  <div className="filtered-empty">
                    <p>No identifiers match your current search or filter criteria.</p>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleResetFilters}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>Reset filters</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <ResultsTable entries={filteredEntries} />
                    <ResultsCards entries={filteredEntries} />
                  </>
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            <strong>FileSure</strong> runs all structural checks client-side. No pasted
            identifiers leave your browser.
          </p>
          <p>
            Provisional and historical code statuses are informational and do not
            constitute official MCA verification.
          </p>
        </div>
      </footer>

      <MethodologyModal
        isOpen={isMethodologyOpen}
        onClose={() => setIsMethodologyOpen(false)}
      />
    </div>
  )
}

export default App
