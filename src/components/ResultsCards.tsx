import type { BatchEntry } from '../engine'
import {
  DuplicateBadge,
  KindBadge,
  RecognitionBadge,
  StructuralValidityBadge,
} from './StatusBadge'

interface ResultsCardsProps {
  readonly entries: readonly BatchEntry[]
}

export function ResultsCards({ entries }: ResultsCardsProps) {
  return (
    <div className="mobile-cards mobile-only">
      {entries.map((entry) => {
        if (!entry.result) {
          return null
        }

        const { result } = entry
        const cin = result.kind === 'CIN' ? result.metadata : null
        const llpin = result.kind === 'LLPIN' ? result.metadata : null

        return (
          <article
            key={entry.lineNumber}
            className={`result-card ${
              result.isStructurallyValid ? '' : 'result-card-invalid'
            }`}
          >
            <header className="result-card-header">
              <div className="result-card-title-row">
                <span className="line-pill mono">#{entry.lineNumber}</span>
                <KindBadge kind={result.kind} />
                <StructuralValidityBadge
                  isStructurallyValid={result.isStructurallyValid}
                />
                <RecognitionBadge status={result.recognitionStatus} />
                {entry.isDuplicate && entry.duplicateOfLine !== null && (
                  <DuplicateBadge duplicateOfLine={entry.duplicateOfLine} />
                )}
              </div>
              <div className="result-card-ids">
                <div>
                  <span className="field-label">Original</span>
                  <code className="raw-code">{entry.raw}</code>
                </div>
                {result.normalized && (
                  <div>
                    <span className="field-label">Normalized</span>
                    <code className="norm-code">{result.normalized}</code>
                  </div>
                )}
              </div>
            </header>

            {cin && (
              <dl className="result-card-grid">
                <div>
                  <dt>Listing</dt>
                  <dd>
                    {cin.listingStatusLabel
                      ? `${cin.listingStatus} · ${cin.listingStatusLabel}`
                      : cin.listingStatus}
                  </dd>
                </div>
                <div>
                  <dt>NIC code</dt>
                  <dd className="mono">{cin.nicCode}</dd>
                </div>
                <div>
                  <dt>Jurisdiction</dt>
                  <dd>
                    {cin.stateLabel ? `${cin.stateCode} · ${cin.stateLabel}` : cin.stateCode}
                    {cin.stateStatus !== 'verified' && (
                      <span className="sub-status"> ({cin.stateStatus})</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd className="mono">{cin.incorporationYear}</dd>
                </div>
                <div>
                  <dt>Classification</dt>
                  <dd>
                    {cin.companyTypeLabel
                      ? `${cin.companyType} · ${cin.companyTypeLabel}`
                      : cin.companyType}
                    {cin.companyTypeStatus !== 'verified' && (
                      <span className="sub-status"> ({cin.companyTypeStatus})</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Reg. number</dt>
                  <dd className="mono">{cin.registrationNumber}</dd>
                </div>
              </dl>
            )}

            {llpin && (
              <dl className="result-card-grid">
                <div>
                  <dt>LLPIN prefix</dt>
                  <dd className="mono">{llpin.prefix}</dd>
                </div>
                <div>
                  <dt>LLPIN serial</dt>
                  <dd className="mono">{llpin.serialNumber}</dd>
                </div>
                <div>
                  <dt>Input format</dt>
                  <dd>{llpin.hadHyphen ? 'Hyphenated' : 'Unhyphenated'}</dd>
                </div>
              </dl>
            )}

            {(result.errors.length > 0 || result.warnings.length > 0) && (
              <ul className="issue-list result-card-issues">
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
          </article>
        )
      })}
    </div>
  )
}
