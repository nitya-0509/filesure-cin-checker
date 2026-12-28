import { Download, RotateCcw, Search } from 'lucide-react'
import type { StatusFilter, TypeFilter } from '../utils'

interface ResultsToolbarProps {
  readonly searchQuery: string
  readonly typeFilter: TypeFilter
  readonly statusFilter: StatusFilter
  readonly filteredCount: number
  readonly totalCount: number
  readonly onSearchChange: (value: string) => void
  readonly onTypeFilterChange: (value: TypeFilter) => void
  readonly onStatusFilterChange: (value: StatusFilter) => void
  readonly onResetFilters: () => void
  readonly onExportCsv: () => void
}

export function ResultsToolbar({
  searchQuery,
  typeFilter,
  statusFilter,
  filteredCount,
  totalCount,
  onSearchChange,
  onTypeFilterChange,
  onStatusFilterChange,
  onResetFilters,
  onExportCsv,
}: ResultsToolbarProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || typeFilter !== 'all' || statusFilter !== 'all'

  return (
    <div className="results-toolbar">
      <div className="toolbar-controls">
        <div className="search-field">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <label htmlFor="results-search" className="sr-only">
            Search results
          </label>
          <input
            id="results-search"
            type="search"
            className="form-input search-input"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search identifier, state, NIC, error..."
          />
        </div>

        <div className="filter-group">
          <label htmlFor="filter-type" className="sr-only">
            Filter by identifier type
          </label>
          <select
            id="filter-type"
            className="form-select"
            value={typeFilter}
            onChange={(event) => onTypeFilterChange(event.target.value as TypeFilter)}
          >
            <option value="all">All types</option>
            <option value="CIN">CIN</option>
            <option value="LLPIN">LLPIN</option>
            <option value="unknown">Unrecognized</option>
          </select>

          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            className="form-select"
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value as StatusFilter)}
          >
            <option value="all">All statuses</option>
            <option value="structurally_valid">Structurally valid</option>
            <option value="structurally_invalid">Structurally invalid</option>
            <option value="recognized">Recognized codes</option>
            <option value="historical">Historical codes</option>
            <option value="provisional">Provisional codes</option>
            <option value="unrecognized_code">Unconfirmed / unknown codes</option>
            <option value="needs_review">All needs review</option>
            <option value="warnings">With warnings</option>
            <option value="duplicates">Duplicates only</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onResetFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="toolbar-actions">
        <span className="results-count" aria-live="polite">
          Showing <strong>{filteredCount.toLocaleString()}</strong> of{' '}
          <strong>{totalCount.toLocaleString()}</strong>
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onExportCsv}
          disabled={filteredCount === 0}
        >
          <Download size={14} aria-hidden="true" />
          <span>Export CSV ({filteredCount})</span>
        </button>
      </div>
    </div>
  )
}
