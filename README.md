# FileSure — Indian CIN & LLPIN Structural Validator

FileSure is a client-side web application and UI-independent TypeScript validation engine for checking **Indian Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** in bulk.

- **Live Deployment:** https://filesure-cin-checker-swart.vercel.app/
- **GitHub Repository:** https://github.com/nitya-0509/filesure-cin-checker

> **Important Disclaimer:** FileSure performs **local structural validation and lookup-table recognition only**. **Live MCA registration verification is not performed.** A structurally valid result never confirms that a company or LLP is registered, active, compliant, or legally valid with the Ministry of Corporate Affairs (MCA).

---

## Problem Statement & Objective

Compliance, finance, legal, and operations teams frequently receive spreadsheets or pasted lists containing mixed Indian corporate identifiers with inconsistent casing, stray whitespace, unhyphenated LLPINs, duplicate entries, legacy/regional jurisdiction codes, or copy-paste corruption (such as zero-width spaces, en dashes, or Unicode lookalikes).

The objective of FileSure is to provide a fast, transparent, privacy-preserving tool that:

1. Separates **structural format validity** from **lookup code recognition** and **live MCA verification**.
2. Extracts embedded CIN metadata and canonicalizes LLPINs without inventing unsupported data.
3. Explicitly flags **historical**, **provisional** (third-party-sourced), **unconfirmed**, and **unknown** codes instead of silently accepting or blindly rejecting them.
4. Processes mixed multiline batches cleanly in the browser with actionable error messages and safe CSV export.

---

## Key Features

- **CIN & LLPIN Structural Validation:** Validates 21-character ASCII CINs and hyphenated (`AAA-1234`) or unhyphenated (`AAA1234`) LLPINs using a pure, UI-independent TypeScript engine.
- **Batch & Multiline Processing:** Handles mixed CIN and LLPIN lists across `LF`, `CRLF`, and `CR` line endings, excludes blank lines from identifier counts, preserves exact raw input and original 1-based line numbers, and enforces configurable limits (`256` characters per line; `100,000` lines per batch).
- **Duplicate Detection:** Tracks duplicates in `O(n)` via `Map` after normalization (e.g., `aaa1234` matches `AAA-1234`, and lowercase CINs match uppercase CINs). Structurally invalid junk is never flagged as a duplicate.
- **CIN Metadata Extraction:** Extracts listing status (`L`/`U`), 5-digit NIC code, 2-letter state/jurisdiction code, 4-digit incorporation year, 3-letter company classification code, and 6-digit ROC registration number. LLPIN extracts **only** prefix, serial number, canonical format (`AAA-1234`), and whether a hyphen was present.
- **Recognition Statuses & Warnings:** Clearly distinguishes `recognized`, `historical`, `provisional`, `unconfirmed`, `unknown`, and `not_applicable` statuses alongside individual error and warning codes.
- **Search, Filters & CSV Export:** Case-insensitive search (including `duplicate`, codes, labels, and messages), identifier-type and status filters, and RFC 4180 CSV export respecting active filters with spreadsheet formula-injection neutralization.
- **Responsive & Accessible Interface:** Desktop 14-column scrollable results table (`>= 900px`), structured mobile/tablet result cards (`< 900px`), keyboard-accessible `About & Methodology` dialog with focus trapping, `Ctrl+Enter`/`Cmd+Enter` submit shortcut, and synthetic sample batch loader.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| UI Framework | React `19.1.0`, React DOM `19.1.0` |
| Language | TypeScript `~5.8.3` (`strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly`) |
| Build Tool | Vite `^6.3.5` (`@vitejs/plugin-react` `^4.4.1`) |
| Icons | Lucide React `^1.96.0` |
| Testing | Vitest `^4.1.12` (`node` environment) |
| Linting | ESLint `^9.25.0`, `typescript-eslint`, React Hooks & Refresh plugins |
| Styling | Plain CSS with custom properties (no CSS framework dependencies) |

---

## Architecture & Folder Structure

The codebase enforces a strict one-way dependency direction: **`components` → `engine` → `data` / `utils`**. The validation engine, lookup data, and utilities have zero imports from React, the DOM, or browser APIs.

```text
filesure-cin-checker/
├── index.html                        # App entry HTML & page metadata
├── package.json                      # Scripts and minimal dependencies
├── tsconfig.json                     # Project references
├── tsconfig.app.json                 # Strict TypeScript config for src/
├── tsconfig.node.json                # TypeScript config for Vite & Vitest configs
├── vite.config.ts                    # Vite + React plugin configuration
├── vitest.config.ts                  # Merges vite.config.ts; node test environment
├── eslint.config.js                  # ESLint flat config
├── research/
│   └── CIN-LLPIN-Format-Research.md  # Format spec, evidence tags & uncertainties
├── src/
│   ├── main.tsx                      # React root mount
│   ├── App.tsx                       # Thin page orchestrator & state management
│   ├── App.css                       # Layout, table, card, modal & responsive styles
│   ├── index.css                     # Base reset and design tokens
│   ├── components/                   # Reusable, accessible UI components
│   │   ├── BatchInputPanel.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Header.tsx
│   │   ├── MethodologyModal.tsx
│   │   ├── ResultsCards.tsx
│   │   ├── ResultsTable.tsx
│   │   ├── ResultsToolbar.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── SummaryCards.tsx
│   │   └── index.ts
│   ├── engine/                       # UI-independent validation domain layer
│   │   ├── types.ts                  # Contracts, issue code union & default limits
│   │   ├── cin.ts                    # Modular CIN structural & lookup validator
│   │   ├── llpin.ts                  # LLPIN structural validator
│   │   ├── llpinFormat.ts            # Shared LLPIN regexes & strict parser
│   │   ├── batch.ts                  # Multiline routing, limits & duplicate detection
│   │   └── index.ts
│   ├── data/                         # Partitioned lookup tables & synthetic samples
│   │   ├── types.ts                  # LookupStatus & EvidenceSourceType contracts
│   │   ├── stateCodes.ts             # 34 verified, 8 historical, 6 provisional, 1 unconfirmed
│   │   ├── classifications.ts        # 2 listing, 12 verified, 1 unconfirmed
│   │   ├── samples.ts                # Clearly labeled synthetic demo batch
│   │   └── index.ts
│   └── utils/                        # Pure shared helpers
│       ├── normalize.ts              # ASCII-only uppercasing & non-ASCII detection
│       ├── csv.ts                    # RFC 4180 CSV serializer + formula guard
│       ├── resultFilters.ts          # Search, type & status filtering logic
│       └── index.ts
└── tests/                            # Vitest unit tests (node environment)
    ├── data/lookups.test.ts
    ├── engine/batch.test.ts
    ├── engine/cin.test.ts
    ├── engine/llpin.test.ts
    └── utils/
        ├── csvAndFilters.test.ts
        └── normalize.test.ts
```

---

## Validation Methodology

Every validation result explicitly separates three independent concepts:

1. **Structural Validity (`isStructurallyValid`):** Does the normalized identifier conform to the expected ASCII character set, length, and fixed field shapes?
   - **CIN (21 ASCII chars):** `[L|U]` + 5 digits (NIC) + 2 ASCII letters (state/jurisdiction) + 4 digits (incorporation year, `0001`–`referenceYear`; no arbitrary `1850` minimum enforced, though pre-`1850` emits a warning) + 3 ASCII letters (classification) + 6 digits (ROC serial; `000000` rejected).
   - **LLPIN (`AAA-1234` or `AAA1234`):** 3 ASCII letters + optional single hyphen + 4 digits. Normalized display form is `AAA-1234`. Serial `0000` is **not** rejected without authoritative MCA prohibition; it emits a `ZERO_SERIAL_NUMBER` warning instead.
   - **ASCII Safety:** `normalizeIdentifier()` trims standard whitespace and converts **only** ASCII `a`–`z` to `A`–`Z`, preventing Unicode case-folding spoofs such as long s (`ſ` → `S`), dotless i (`ı`), or Kelvin sign (`K`). Non-ASCII characters (including zero-width spaces `\u200B` and en dashes `–`), internal whitespace, labels, quotes, and trailing punctuation are rejected rather than silently stripped.
2. **Code Recognition (`recognitionStatus`):** Reflects local lookup status independently of structure:
   - `recognized`: All embedded CIN lookup codes are in the established `verified` tables.
   - `historical`: Structurally valid; contains legacy or sub-jurisdiction codes (e.g., `OR`, `TG`, `PN`, `TZ`, `DD`, `DN`, `UA`, `UR`). Emits a warning.
   - `provisional`: Structurally valid; contains codes backed by third-party evidence only (e.g., `DC`, `LA`, `ME`, `MR`, `UW`, `WR`). Emits a warning and is **not** presented as officially confirmed.
   - `unconfirmed`: Structurally valid; contains an unconfirmed alias (e.g., `CG`, `ULC`). Emits a warning and sets `isValid: false`.
   - `unknown`: Structurally valid (or failed format lookup) with a code absent from local tables. Emits a warning and sets `isValid: false`.
   - `not_applicable`: Used for LLPIN (which embeds no lookup codes) and unrecognized input.
3. **MCA Registration Verification (`verificationStatus`):** Always **`'not_performed'`**. FileSure does not query the MCA portal or any external registry.

For detailed field positions, evidence classifications, and unresolved research questions, see [research/CIN-LLPIN-Format-Research.md](research/CIN-LLPIN-Format-Research.md).

---

## Privacy

Based on direct inspection of the codebase (`src/` and `index.html`):

- **100% client-side processing:** All parsing, validation, filtering, duplicate detection, and CSV generation run in memory inside your browser.
- **No data transmission:** The application makes no `fetch`, `XMLHttpRequest`, or `sendBeacon` requests and includes no backend API, analytics, or external font/script embeds.
- **No browser persistence:** The application does not write to `localStorage`, `sessionStorage`, `IndexedDB`, or cookies. Pasted data exists only in React component state and is cleared when you click **Clear**, refresh, or close the tab.
- **CSV downloads:** Clicking **Export CSV** creates a temporary in-memory `Blob` URL locally, triggers the browser download, and immediately revokes the object URL.
- **Hosting note:** Standard static-hosting HTTP request logs may be recorded by the hosting provider (Vercel) when loading the app assets themselves, but pasted identifier text is never sent to a server.

---

## Installation & Local Development

### Prerequisites
- Node.js `>= 20` and npm (developed and tested on Node `v20.11.0`, npm `10.2.4`).

### Setup & Commands

```bash
git clone https://github.com/nitya-0509/filesure-cin-checker.git
cd filesure-cin-checker
npm install
```

Available scripts (matching `package.json`):

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite local development server |
| `npm run build` | Run strict TypeScript project build (`tsc -b`) and production Vite bundle (`vite build`) |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm test` | Run the Vitest unit test suite once (`vitest run`) |
| `npm run test:watch` | Run Vitest in interactive watch mode |

---

## Testing & Latest Verification Results

All unit tests run in Vitest's `node` environment using **synthetic test fixtures** (explicitly labeled in each test file; no real company records claimed).

Latest verified output from Milestone 5 QA:

- **`npm run build`:** Passed — `2280` modules transformed (`dist/assets/index-3Lumg0N9.js` `284.26 kB`, `dist/assets/index-omg6z_oF.css` `15.91 kB`).
- **`npm run lint`:** Passed — `0` errors, `0` warnings.
- **`npm test`:** Passed — **`6` test files, `46` tests passed** in `1.59s`:
  - `tests/data/lookups.test.ts` (`8` tests)
  - `tests/engine/batch.test.ts` (`6` tests)
  - `tests/engine/cin.test.ts` (`16` tests)
  - `tests/engine/llpin.test.ts` (`8` tests)
  - `tests/utils/csvAndFilters.test.ts` (`3` tests)
  - `tests/utils/normalize.test.ts` (`5` tests)

---

## Known Limitations & Future Improvements

### Known Limitations
- **No live MCA verification:** Cannot confirm whether a CIN or LLPIN exists, is active, struck off, amalgamated, or matches a company name.
- **No bundled primary `mca.gov.in` code table:** Standard codes are tagged `'official_secondary'`; provisional 2026 RoC restructuring codes (`DC`, `ME`, `MR`, `UW`, `WR`) and `LA` are tagged `'third_party_only'`; aliases `CG` and `ULC` remain `'unconfirmed'`.
- **NIC activity validation:** Checks only the 5-digit numeric structure (with a warning for `00000`), not membership in official NIC-2008 / NIC-2004 activity tables.
- **No automatic cleanup of pasted text:** Labels (e.g., `LLPIN: AAA-1234`), quotes, or trailing commas are rejected explicitly rather than stripped.
- **Desktop table width:** The full 14-column desktop table scrolls horizontally inside its card wrapper at `1440px` without causing page-level horizontal overflow.
- **Sample identifiers are synthetic:** The `Load Sample` batch demonstrates edge cases and does not represent verified real-world entities.

### Potential Future Improvements
- Bundle an official MCA primary-source code table once obtained and verified, upgrading `'official_secondary'` / `'third_party_only'` evidence tags accordingly.
- Add optional NIC-2008 / NIC-2004 activity code lookup and description display.
- Support optional client-side CSV/TSV file upload with explicit column selection.
- Add an optional compact/expanded column toggle for the desktop results table.
- Add browser-level automated tests (e.g., Playwright) covering CSV download dialogs and extreme batch sizes (`> 100,000` lines).
