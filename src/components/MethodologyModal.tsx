import { useEffect, useRef } from 'react'
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react'
import { DEFAULT_MAX_BATCH_LINES, DEFAULT_MAX_INPUT_LENGTH } from '../engine'

interface MethodologyModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
}

export function MethodologyModal({ isOpen, onClose }: MethodologyModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return
      }

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusable.length === 0) {
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="methodology-title"
      >
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">About &amp; Methodology</p>
            <h2 id="methodology-title">How FileSure validates identifiers</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close methodology dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="notice-banner notice-warning" role="note">
            <ShieldAlert size={18} className="notice-icon" aria-hidden="true" />
            <div>
              <strong>Live MCA verification is not performed.</strong> A structurally valid
              CIN or LLPIN only confirms formatting and local lookup recognition. It never
              confirms that an entity is registered, active, compliant, or legally valid.
            </div>
          </div>

          <section className="methodology-section">
            <h3>What is checked locally</h3>
            <ul>
              <li>
                <strong>CIN (21 ASCII characters):</strong> Listing status (<code>L</code>/
                <code>U</code>), 5-digit NIC code, 2-letter state/jurisdiction code, 4-digit
                incorporation year (no arbitrary 1850 minimum; future years rejected), 3-letter
                classification code, and 6-digit ROC registration number.
              </li>
              <li>
                <strong>LLPIN:</strong> Accepts <code>AAA-1234</code> and <code>AAA1234</code>
                , outputs canonical <code>AAA-1234</code>, extracts prefix and serial only,
                and warns (without rejecting) on serial <code>0000</code>.
              </li>
              <li>
                <strong>Input safety:</strong> Only ASCII lowercase letters are uppercased;
                Unicode lookalikes (e.g. long s <code>ſ</code>), zero-width spaces, en dashes,
                internal whitespace, labels, and trailing punctuation are rejected instead of
                silently stripped.
              </li>
              <li>
                <strong>Batch limits &amp; privacy:</strong> Processing runs entirely inside
                your browser (no server uploads). Default limits are{' '}
                <strong>{DEFAULT_MAX_INPUT_LENGTH}</strong> characters per line and{' '}
                <strong>{DEFAULT_MAX_BATCH_LINES.toLocaleString()}</strong> lines per batch.
              </li>
            </ul>
          </section>

          <section className="methodology-section">
            <h3>Recognition status legend</h3>
            <dl className="legend-list">
              <div>
                <dt>
                  <CheckCircle2 size={14} className="legend-icon-ok" aria-hidden="true" />{' '}
                  Recognized
                </dt>
                <dd>
                  All embedded lookup codes match established secondary MCA reference tables.
                </dd>
              </div>
              <div>
                <dt>
                  <Info size={14} className="legend-icon-hist" aria-hidden="true" /> Historical
                </dt>
                <dd>
                  Legacy or sub-jurisdiction codes observed in older CINs (e.g.{' '}
                  <code>OR</code>, <code>TG</code>, <code>PN</code>, <code>TZ</code>,{' '}
                  <code>DD</code>, <code>DN</code>, <code>UA</code>, <code>UR</code>). Verify
                  against official master data.
                </dd>
              </div>
              <div>
                <dt>
                  <Info size={14} className="legend-icon-prov" aria-hidden="true" /> Provisional
                </dt>
                <dd>
                  Reported in third-party compliance sources only (e.g. <code>DC</code>,{' '}
                  <code>UW</code>, <code>MR</code>, <code>ME</code>, <code>WR</code>,{' '}
                  <code>LA</code>). Not officially confirmed in a bundled MCA specification.
                </dd>
              </div>
              <div>
                <dt>
                  <AlertTriangle size={14} className="legend-icon-warn" aria-hidden="true" />{' '}
                  Unconfirmed / Unknown
                </dt>
                <dd>
                  Format matches the 21-character CIN shape, but the code is an unconfirmed
                  alias (e.g. <code>CG</code>, <code>ULC</code>) or absent from local tables.
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}
