import { Info, ShieldCheck } from 'lucide-react'

interface HeaderProps {
  readonly isMethodologyOpen: boolean
  readonly onOpenMethodology: () => void
}

export function Header({ isMethodologyOpen, onOpenMethodology }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand-link" aria-label="FileSure home">
          <span className="brand-mark" aria-hidden="true">
            <ShieldCheck size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-name">FileSure</span>
            <span className="brand-tagline">Corporate Identifier Checker</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <span className="nav-status-pill" title="Validation runs strictly locally in the browser">
            Local Structural Check
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenMethodology}
            aria-haspopup="dialog"
            aria-expanded={isMethodologyOpen}
          >
            <Info size={15} aria-hidden="true" />
            <span>About &amp; Methodology</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
