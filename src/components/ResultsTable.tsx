import type { BatchEntry } from '../engine'
import {
  DuplicateBadge,
  KindBadge,
  RecognitionBadge,
  StructuralValidityBadge,
} from './StatusBadge'

interface ResultsTableProps {
  readonly entries: readonly BatchEntry[]
}

function formatCodeWithLabel(code: string, label: string | null): string {
  return label ? `${code} · ${label}` : code
}

export function ResultsTable({ entries }: ResultsTableProps) {
  return (
    <div className="table-wrapper desktop-only">
      <table className="results-table">
        <thead>
          <tr>
            <th scope="col" className="col-line">
              #
            </th>
            <th scope="col">Original Input</th>
            <th scope="col">Type</th>
            <th scope="col">Normalized</th>
            <th scope="col">Structure</th>
            <th scope="col">Recognition</th>
            <th scope="col">Listing</th>
            <th scope="col">NIC</th>
            <th scope="col">Jurisdiction</th>
            <th scope="col">Year</th>
            <th scope="col">Classification</th>
            <th scope="col">Reg. No.</th>
            <th scope="col">LLPIN Prefix / Serial</th>
            <th scope="col" className="col-issues">
              Errors &amp; Warnings
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            if (!entry.result) {
              return null
            }

            const { result } = entry
            const cin = result.kind === 'CIN' ? result.metadata : null
            const llpin = result.kind === 'LLPIN' ? result.metadata : null

            return (
              <tr
                key={entry.lineNumber}
                className={
                  result.isStructurallyValid ? undefined : 'row-structurally-invalid'
                }
              >
                <td className="col-line mono">{entry.lineNumber}</td>
                <td>
                  <div className="cell-stack">
                    <code className="raw-code">{entry.raw}</code>
                    {entry.isDuplicate && entry.duplicateOfLine !== null && (
                      <DuplicateBadge duplicateOfLine={entry.duplicateOfLine} />
                    )}
                  </div>
                </td>
                <td>
                  <KindBadge kind={result.kind} />
                </td>
                <td>
                  {result.normalized ? (
                    <code className="norm-code">{result.normalized}</code>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td>
                  <StructuralValidityBadge
                    isStructurallyValid={result.isStructurallyValid}
                  />
                </td>
                <td>
                  <RecognitionBadge status={result.recognitionStatus} />
                </td>
                <td>
                  {cin ? (
                    <span className="detail-text">
                      {formatCodeWithLabel(cin.listingStatus, cin.listingStatusLabel)}
                    </span>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td className="mono">{cin ? cin.nicCode : <span className="muted">—</span>}</td>
                <td>
                  {cin ? (
                    <div className="cell-stack">
                      <span className="detail-text">
                        {formatCodeWithLabel(cin.stateCode, cin.stateLabel)}
                      </span>
                      {cin.stateStatus !== 'verified' && (
                        <span className="sub-status">Status: {cin.stateStatus}</span>
                      )}
                    </div>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td className="mono">
                  {cin ? cin.incorporationYear : <span className="muted">—</span>}
                </td>
                <td>
                  {cin ? (
                    <div className="cell-stack">
                      <span className="detail-text">
                        {formatCodeWithLabel(cin.companyType, cin.companyTypeLabel)}
                      </span>
                      {cin.companyTypeStatus !== 'verified' && (
                        <span className="sub-status">
                          Status: {cin.companyTypeStatus}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td className="mono">
                  {cin ? cin.registrationNumber : <span className="muted">—</span>}
                </td>
                <td>
                  {llpin ? (
                    <div className="cell-stack">
                      <span className="mono">
                        {llpin.prefix} / {llpin.serialNumber}
                      </span>
                      {!llpin.hadHyphen && (
                        <span className="sub-status">Normalized from unhyphenated</span>
                      )}
                    </div>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                <td className="col-issues">
                  {result.errors.length === 0 && result.warnings.length === 0 ? (
                    <span className="muted">None</span>
                  ) : (
                    <ul className="issue-list">
                      {result.errors.map((issue, idx) => (
                        <li key={`${issue.code}-${idx}`} className="issue-item issue-error">
                          <span className="issue-code">{issue.code}</span>
                          <span>{issue.message}</span>
                        </li>
                      ))}
                      {result.warnings.map((issue, idx) => (
                        <li key={`${issue.code}-${idx}`} className="issue-item issue-warning">
                          <span className="issue-code">{issue.code}</span>
                          <span>{issue.message}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
