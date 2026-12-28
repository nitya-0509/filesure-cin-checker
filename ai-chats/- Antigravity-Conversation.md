Ran inspect workspace files
Analyzed package.json:L1-30
Analyzed vite.config.ts:L1-7
Analyzed tsconfig.json:L1-7
Ran list project subdirectories
Analyzed tsconfig.app.json:L1-27
Analyzed tsconfig.node.json:L1-25
Analyzed eslint.config.js:L1-28
Analyzed index.html:L1-13
Analyzed README.md:L1-54
Analyzed App.tsx:L1-35
Analyzed main.tsx:L1-10
Analyzed index.css:L1-68
Analyzed App.css:L1-42
Ran check git status and history
Ran check Node, npm, and package versions
Ran install Vitest dev dependency · Exited with code 1
Ran check latest Vitest compatibility
Check Vitest 3 and 4 compatibility
Ran check Vitest 4 compatibility
Ran install Vitest dev dependency · Exited with code 1
Ran verify Lucide React icon exports
Ran inspect npm install error log
Ran install Vitest dev dependency
Analyzed package.json:L1-31
Created vitest.config.ts
Edited tsconfig.node.json
Edited index.html
Created types.ts
Created cin.ts
Created llpin.ts
Created index.ts
Edited package.json
Created types.ts
Created stateCodes.ts
Created classifications.ts
Created index.ts
Created normalize.ts
Created index.ts
Created AppShell.tsx
Created index.ts
Edited App.tsx
Edited App.css
Edited index.css
Created normalize.test.ts
Created skeleton.test.ts
Ran run build, lint, and unit tests

I have installed `vitest`, created the layered architecture files, and configured Vitest. I am now running the build, lint, and unit test verification checks and will share the full summary once they complete.

I inspected the project, established a clean layered architecture built around your existing folders, configured Vitest without modifying Vite or React configs, and verified that build, lint, and tests all pass.

### Existing Project Findings
- **Stack:** React `19.1.0`, TypeScript `~5.8.3`, Vite `6.4.6` (specified as `^6.3.5` in `package.json`), ESLint `9.25.0`, and `lucide-react` `1.96.0` (already installed).
- **Runtime:** Node `v20.11.0`, npm `10.2.4`.
- **Pre-existing folders:** `src/components/`, `src/data/`, `src/engine/`, `src/utils/`, `src/assets/`, `tests/`, `research/`, and `ai-chats/` were present and empty (except `src/assets/react.svg`).
- **TypeScript constraints (`tsconfig.app.json`):** `strict`, `verbatimModuleSyntax`, `erasableSyntaxOnly` (no `enum`/namespaces—union types and `as const` used throughout), and `allowImportingTsExtensions`.

### Architecture

```text
filesure-cin-checker/
├── index.html                    # Updated title only
├── package.json                  # Added vitest devDependency + test scripts
├── tsconfig.json                 # Unchanged
├── tsconfig.app.json             # Unchanged
├── tsconfig.node.json            # Included vitest.config.ts for type-checking
├── vite.config.ts                # Unchanged
├── vitest.config.ts              # New: merges vite.config.ts, uses node env
├── eslint.config.js              # Unchanged
├── research/                     # Unchanged (for verified MCA specs)
├── ai-chats/                     # Unchanged
├── src/
│   ├── main.tsx                  # Unchanged
│   ├── vite-env.d.ts             # Unchanged
│   ├── index.css                 # Minimal base theme styles (light/dark)
│   ├── App.css                   # Minimal layout styles for AppShell
│   ├── App.tsx                   # Renders <AppShell />
│   ├── components/               # UI layer (React + Lucide React only)
│   │   ├── AppShell.tsx
│   │   └── index.ts
│   ├── engine/                   # UI-independent CIN & LLPIN validation layer
│   │   ├── types.ts
│   │   ├── cin.ts
│   │   ├── llpin.ts
│   │   └── index.ts
│   ├── data/                     # Static lookup data (empty placeholders)
│   │   ├── types.ts
│   │   ├── stateCodes.ts
│   │   ├── classifications.ts
│   │   └── index.ts
│   └── utils/                    # Pure shared helpers (no DOM/React)
│       ├── normalize.ts
│       └── index.ts
└── tests/                        # Vitest unit tests (node environment)
    ├── engine/
    │   └── skeleton.test.ts
    └── utils/
        └── normalize.test.ts
```

**Dependency direction:** `components` → (future calls into) `engine` → `utils` and `data`. Neither `engine/`, `data/`, nor `utils/` imports React, DOM, or browser APIs.

### Every Change Made

#### Configuration & Dependencies
- **Installed `vitest@^4.1.12`** (devDependency only — compatible with Node 20 and Vite 6; no `jsdom`, `happy-dom`, Testing Library, or CSS/validation libraries added).
  - *Note:* npm `10.2.4` hit a known arborist bug (`Cannot read properties of null (reading 'edgesOut')`) resolving Vitest's optional peer deps (`@vitest/ui` / `@vitejs/devtools-vitest`), so Vitest was installed with `npm install -D --legacy-peer-deps vitest@^4.1.12`, which avoided pulling in unnecessary optional peers (26 packages added, 0 vulnerabilities).
- [package.json](file:///c:/Users/tugan/filesure-cin-checker/package.json#L6-L13) — Added `"test": "vitest run"` and `"test:watch": "vitest"` scripts while keeping `dev`, `build`, `lint`, and `preview` unchanged.
- [vitest.config.ts](file:///c:/Users/tugan/filesure-cin-checker/vitest.config.ts) — Created a dedicated Vitest config that reuses [vite.config.ts](file:///c:/Users/tugan/filesure-cin-checker/vite.config.ts) via `mergeConfig` (leaving `vite.config.ts` untouched), runs tests in the `node` environment to enforce UI independence, targets `tests/**/*.{test,spec}.{ts,tsx}`, and enables `clearMocks: true`.
- [tsconfig.node.json](file:///c:/Users/tugan/filesure-cin-checker/tsconfig.node.json#L24) — Added `"vitest.config.ts"` to `"include"` so `tsc -b` type-checks it alongside `vite.config.ts`. All compiler options remain unchanged.
- [index.html](file:///c:/Users/tugan/filesure-cin-checker/index.html#L7) — Updated `<title>` from `Vite + React + TS` to `FileSure CIN Checker`.

#### Validation Engine (`src/engine/`)
- [types.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/types.ts) — Defines pure domain contracts: `IdentifierKind` (`'CIN' | 'LLPIN'`), `ValidationSeverity`, `ValidationIssue`, `IdentifierSegment`, and `ValidationResult` using `erasableSyntaxOnly`-compatible types.
- [cin.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/cin.ts) — Exports placeholder `validateCin(input: string)` using `normalizeIdentifier` and returning `isValid: false` with a `NOT_IMPLEMENTED` issue. No rules, regexes, or classifications are invented.
- [llpin.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/llpin.ts) — Exports placeholder `validateLlpin(input: string)` with the same unimplemented contract.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/index.ts) — Barrel export for engine functions and types.

#### Lookup Data (`src/data/`)
- [types.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/types.ts) — Defines `LookupEntry` and `LookupTable`.
- [stateCodes.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/stateCodes.ts) — Exports empty `STATE_CODES: LookupTable = {}` awaiting verified mappings from `research/`.
- [classifications.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/classifications.ts) — Exports empty `CLASSIFICATION_TABLES: Readonly<Record<string, LookupTable>> = {}` awaiting verified MCA classification tables.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/index.ts) — Barrel export for lookup tables and types.

#### Utilities (`src/utils/`)
- [normalize.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/normalize.ts) — Exports `normalizeIdentifier(raw: string)` which only trims surrounding whitespace and uppercases (`raw.trim().toUpperCase()`), preserving internal whitespace/punctuation so future validators can explicitly report invalid characters.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/index.ts) — Barrel export.

#### UI Components & Entry (`src/components/`, `src/App.*`)
- [AppShell.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/AppShell.tsx) — Minimal scaffold shell displaying the five architecture layers using `lucide-react` icons (`ShieldCheck`, `Layers`, `Database`, `Wrench`, `FlaskConical`). Does not implement the checker app yet.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/components/index.ts) — Barrel export for `AppShell`.
- [App.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/App.tsx) — Replaced the Vite counter demo with `<AppShell />`.
- [App.css](file:///c:/Users/tugan/filesure-cin-checker/src/App.css) & [index.css](file:///c:/Users/tugan/filesure-cin-checker/src/index.css) — Replaced template logo/spinner styles with minimal light/dark-aware layout styles for `AppShell`.

#### Unit Tests (`tests/`)
- [normalize.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/utils/normalize.test.ts) — Verifies trimming/uppercasing, preserving internal whitespace, and whitespace-only input handling.
- [skeleton.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/skeleton.test.ts) — Verifies `validateCin` and `validateLlpin` return structured `NOT_IMPLEMENTED` results and that `STATE_CODES` and `CLASSIFICATION_TABLES` start empty.

### Verification Results
- `npm run build` (`tsc -b && vite build`): **Passed** — transformed 2,258 modules, built cleanly in 13.98s.
- `npm run lint` (`eslint .`): **Passed** — exit code 0, no errors or warnings.
- `npm test` (`vitest run`): **Passed** — 2 test files, 6 tests passed in 1.14s (`node` environment).

### Preserved Untouched
- [vite.config.ts](file:///c:/Users/tugan/filesure-cin-checker/vite.config.ts), [tsconfig.json](file:///c:/Users/tugan/filesure-cin-checker/tsconfig.json), [tsconfig.app.json](file:///c:/Users/tugan/filesure-cin-checker/tsconfig.app.json), [eslint.config.js](file:///c:/Users/tugan/filesure-cin-checker/eslint.config.js), [src/main.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/main.tsx), [src/vite-env.d.ts](file:///c:/Users/tugan/filesure-cin-checker/src/vite-env.d.ts), `src/assets/react.svg`, `public/vite.svg`, `research/`, and `ai-chats/`.

*(Note: `npm run dev` was not started inside this session; your Vite dev server config is unchanged and ready to run. The `eslint-visitor-keys@5.0.1` Node engine warning from npm is pre-existing and expects Node `>=20.19.0`.)*

Whenever you're ready with verified CIN/LLPIN specifications and state/classification mappings in `research/`, we can populate `src/data/` and implement `src/engine/` with full unit tests before building the UI.
Ran list research directory files
Analyzing CIN-LLPIN-Format-Research.md
Canceled find markdown files in workspace
Killed task Find markdown files in workspace
Ran check workspace folders for research doc
Searched MCA India CIN 21 digit format official state codes list MH DL KA TN TG TS AP
Searched MCA India CIN company type classification codes PTC PLC OPC GOI SGC FTC ULC ULT NPL
Searched India MCA LLPIN format AAA-1234 official specification length characters
Searched complete list of all CIN state codes India MCA ROC codes PN TZ UA UR OR CT
Searched CIN company classification codes GAP GAT NPL ULL ULC ULT FLC FTC SGC GOI OPC PTC PLC MCA
Searched MCA 2026 ROC restructuring DC UW MR ME WR CIN state codes
Searched "DN" "DD" "LA" "CG" "CT" "UA" "UR" "UT" CIN state code MCA India
Edited types.ts
Edited stateCodes.ts
Edited classifications.ts
Edited index.ts
Edited types.ts
Edited cin.ts
Edited llpin.ts
Created batch.ts
Edited index.ts
Edited batch.ts
Ran remove Milestone 1 skeleton test
Created lookups.test.ts
Created cin.test.ts
Created llpin.test.ts
Created batch.test.ts
Ran run build, lint, and unit tests · Exited with code 1

Milestone 2 engine, lookup tables, batch processor, and synthetic unit tests are implemented. I am running `npm run build`, `npm run lint`, and `npm test` now and will share the complete summary once finished.

Edited llpin.ts
Ran run build, lint, and unit tests · Exited with code 1

Error Unknown: API error (attempt 1): request failed: Post "https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse": dial tcp: lookup daily-cloudcode-pa.googleapis.com: no such host (Error ID: 34371b2f-6bda-4821-9617-608f17776063-123)

Error Unknown: API error (attempt 2): request failed: Post "https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse": dial tcp: lookup daily-cloudcode-pa.googleapis.com: no such host (Error ID: 34371b2f-6bda-4821-9617-608f17776063-124)

Error Unknown: API error (attempt 3): request failed: Post "https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse": dial tcp: lookup daily-cloudcode-pa.googleapis.com: no such host (Error ID: 34371b2f-6bda-4821-9617-608f17776063-125)

Fixed the ES2020 compatibility error in `src/engine/llpin.ts` (`.replace(/-/g, '')` instead of `.replaceAll`) and re-ran `npm run build`, `npm run lint`, and `npm test`. I'll report the results once complete.

Edited types.ts
Ran run build, lint, and unit tests

Fixed the empty-interface ESLint error in `src/engine/types.ts` and re-ran `npm run build`, `npm run lint`, and `npm test`. Waiting for completion.

Milestone 2 is complete. The UI-independent CIN, LLPIN, and batch validation engine, categorized lookup tables, and synthetic Vitest suite are implemented and passing build, lint, and tests.

> **Important Note on Research Document:** `research/CIN-LLPIN-Format-Research.md` was **not present** in the workspace (`research/` is empty). Rather than blindly assuming details, lookup entries were cross-checked against public references and partitioned conservatively according to your corrections.

---

### Changed & Added Files

#### Lookup Data (`src/data/`)
- [types.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/types.ts) — Added `LookupStatus` (`'verified' | 'historical' | 'unconfirmed'`) and enriched `LookupEntry` with `status`, optional `notes`, and optional `successorCode`.
- [stateCodes.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/stateCodes.ts) — Separated `VERIFIED_STATE_CODES` (35 entries), `HISTORICAL_STATE_CODES` (8 entries: `DD`, `DN`, `OR`, `PN`, `TG`, `TZ`, `UA`, `UR`), and `UNCONFIRMED_STATE_CODES` (6 entries: `CG`, `DC`, `ME`, `MR`, `UW`, `WR`), plus combined `STATE_CODES` and `lookupStateCode()`.
- [classifications.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/classifications.ts) — Added `LISTING_STATUS_CODES` (`L`, `U`), `VERIFIED_CLASSIFICATION_CODES` (12 entries: `FLC`, `FTC`, `GAP`, `GAT`, `GOI`, `NPL`, `OPC`, `PLC`, `PTC`, `SGC`, `ULL`, `ULT`), empty `HISTORICAL_CLASSIFICATION_CODES`, `UNCONFIRMED_CLASSIFICATION_CODES` (`ULC`), `COMPANY_CLASSIFICATION_CODES`, `CLASSIFICATION_TABLES`, `lookupListingStatus()`, and `lookupClassificationCode()`.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/index.ts) — Exported all new lookup tables, functions, and types.

#### Validation Engine (`src/engine/`)
- [types.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/types.ts) — Added `VerificationStatus` (`'not_performed'`), `CinMetadata`, `LlpinMetadata`, specialized `CinValidationResult`, `LlpinValidationResult`, `UnknownValidationResult`, `errors`/`warnings` arrays alongside `issues`, `CinValidationOptions`, and batch types (`BatchEntry`, `BatchValidationSummary`, `BatchValidationResult`, `BatchValidationOptions`).
- [cin.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/cin.ts) — Implemented `validateCin(input, options?)` and exported `CIN_LENGTH = 21`.
- [llpin.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/llpin.ts) — Implemented `validateLlpin(input)`.
- [batch.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/batch.ts) — Implemented `validateBatch(input, options?)` for mixed multiline processing.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/index.ts) — Exported `CIN_LENGTH`, `validateCin`, `validateLlpin`, `validateBatch`, and all types.

#### Tests (`tests/`)
- Removed Milestone 1 placeholder `tests/engine/skeleton.test.ts`.
- [lookups.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/data/lookups.test.ts) — Verifies partition separation, non-overlapping keys, unconfirmed status of `DC`, `UW`, `MR`, `ME`, `WR`, `CG`, `ULC`, and safe prototype-key lookups.
- [cin.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/cin.test.ts) — Synthetic CIN fixtures covering valid listed/unlisted CINs, lowercase/trimming, invalid lengths, invalid listing prefixes, invalid NIC chars & `00000` warning, historical vs unconfirmed vs unknown jurisdiction codes, future/zero/non-digit/pre-1850 incorporation years, verified/unconfirmed/unknown classification codes, invalid serial numbers (`000000` and alphanumeric), internal whitespace, special characters, and multi-error single-pass reporting.
- [llpin.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/llpin.test.ts) — Synthetic LLPIN fixtures covering hyphenated and unhyphenated inputs, canonical `AAA-1234` normalization, lowercase/trimming, `0000` serial accepted with warning, internal whitespace rejection, invalid lengths/formats/characters, empty input, and verification that no non-encoded metadata is invented.
- [batch.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/batch.test.ts) — Synthetic mixed batch tests covering empty input, CRLF/LF line endings, blank lines, preserved original text & 1-based line numbers, cross-format duplicate detection (`aaa1234` vs `AAA-1234`, lowercase vs uppercase CIN), unconfirmed/invalid/unrecognized routing, a 50,000-character line, and a 5,002-line batch.
- Preserved [normalize.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/utils/normalize.test.ts) unchanged.

No changes were made to `vite.config.ts`, `tsconfig*.json`, `package.json`, `src/components/`, `src/App.*`, or frontend styling.

---

### Validation Rules Implemented

#### `validateCin(input, { referenceYear? })`
- **Normalization & Guards:** Trims surrounding whitespace and uppercases via `normalizeIdentifier`. Rejects empty input (`EMPTY_INPUT`), internal whitespace (`INTERNAL_WHITESPACE`), non-ASCII-alphanumeric characters (`INVALID_CHARACTERS`), and length != 21 (`INVALID_LENGTH`).
- **6 Extracted Segments & Metadata** (evaluated in one pass when length === 21):
  1. **Listing Status (`[0..1)`):** Must be `L` or `U` (`INVALID_LISTING_STATUS` otherwise).
  2. **NIC Code (`[1..6)`):** Must match `/^\d{5}$/` (`INVALID_NIC_CODE`). Emits `ZERO_NIC_CODE` warning for `00000`.
  3. **State / Jurisdiction (`[6..8)`):** Must match `/^[A-Z]{2}$/` (`INVALID_JURISDICTION_FORMAT`). Verified → accepted; Historical → accepted with `HISTORICAL_JURISDICTION_CODE` warning; Unconfirmed (`DC`, `UW`, `MR`, `ME`, `WR`, `CG`) → rejected with `UNCONFIRMED_JURISDICTION_CODE`; Missing → rejected with `UNKNOWN_JURISDICTION_CODE`.
  4. **Incorporation Year (`[8..12)`):** Must match `/^\d{4}$/` and be > `0` (`INVALID_INCORPORATION_YEAR`). Rejects `> referenceYear` (`FUTURE_INCORPORATION_YEAR`, default `new Date().getFullYear()`). **No 1850 minimum enforced:** years `< 1850` remain structurally valid with an `EARLY_INCORPORATION_YEAR` warning.
  5. **Company Classification (`[12..15)`):** Must match `/^[A-Z]{3}$/` (`INVALID_CLASSIFICATION_FORMAT`). Verified → accepted; Historical → accepted with `HISTORICAL_CLASSIFICATION_CODE` warning; Unconfirmed (`ULC`) → rejected with `UNCONFIRMED_CLASSIFICATION_CODE`; Missing → rejected with `UNKNOWN_CLASSIFICATION_CODE`.
  6. **ROC Registration Number (`[15..21)`):** Must match `/^\d{6}$/` and not be `'000000'` (`INVALID_REGISTRATION_NUMBER`).
- **Verification Separation:** Always sets `verificationStatus: 'not_performed'`.

#### `validateLlpin(input)`
- **Normalization & Guards:** Trims surrounding whitespace and uppercases. Rejects empty input (`EMPTY_INPUT`), internal whitespace (`INTERNAL_WHITESPACE`), characters outside `[A-Z0-9-]` (`INVALID_CHARACTERS`), wrong lengths (`INVALID_LENGTH`), and malformed patterns (`INVALID_LLPIN_FORMAT`).
- **Accepted Forms:** Both `AAA-1234` and `AAA1234` via `/^([A-Z]{3})(-?)(\d{4})$/`.
- **Serial `0000`:** Structurally accepted with a `ZERO_SERIAL_NUMBER` warning (not rejected).
- **Output:** Extracts only `prefix`, `serialNumber`, `canonicalFormat` (`AAA-1234`), and `hadHyphen`. Sets `normalized` to `AAA-1234` and `verificationStatus: 'not_performed'`.

#### `validateBatch(input, { referenceYear? })`
- Splits on `\r\n`, `\r`, or `\n`; preserves exact `raw` line and 1-based `lineNumber`.
- Marks empty/whitespace-only lines with `isEmpty: true` and `result: null`.
- Routes lines using linear-time structural heuristics to `validateLlpin`, `validateCin`, or `UnknownValidationResult` (`kind: null`, `UNRECOGNIZED_IDENTIFIER_FORMAT`).
- Tracks duplicates in `O(n)` via `Map<string, number>` keyed on `result.normalized`, so `aaa1234` and `AAA-1234` (or mixed-case CINs) are flagged with `isDuplicate: true` and `duplicateOfLine`.
- Uses only linear-time regexes so large batches and very long lines do not stall.

---

### Verification Results
- `npm run build` (`tsc -b && vite build`): **Passed** — 2,258 modules transformed, built in 9.90s.
- `npm run lint` (`eslint .`): **Passed** — 0 errors, 0 warnings.
- `npm test` (`vitest run`): **Passed** — **5 test files, 34 tests passed** in 2.02s (`node` environment):
  - `tests/utils/normalize.test.ts` (3 tests)
  - `tests/data/lookups.test.ts` (7 tests)
  - `tests/engine/llpin.test.ts` (6 tests)
  - `tests/engine/cin.test.ts` (14 tests)
  - `tests/engine/batch.test.ts` (4 tests)

*(Two minor strictness fixes were made during verification: replaced `.replaceAll('-', '')` with `.replace(/-/g, '')` in `llpin.ts` to match the existing `ES2020` target in `tsconfig.app.json`, and converted empty interface `BatchValidationOptions` to a type alias in `types.ts` to satisfy `@typescript-eslint/no-empty-object-type`.)*

---

### Unresolved Research Questions & Assumptions
1. **Missing Research File:** `research/CIN-LLPIN-Format-Research.md` was not present in the workspace; reconciling our lookup tables against your saved research notes once added is recommended.
2. **2026 RoC Restructuring Codes:** Whether MCA officially assigns `DC`, `UW`, `MR`, `ME`, or `WR` inside newly issued CINs remains unverified; they are currently rejected as `UNCONFIRMED_JURISDICTION_CODE`.
3. **Sub-Jurisdiction & Merged UT Codes:** `DD` and `DN` (post-2020 UT merger), `PN`, `TZ`, `OR`, `TG`, `UA`, and `UR` are treated as `historical` (accepted with warning). Whether new incorporations in the merged UT use `DN`, `DD`, or another code requires official MCA confirmation.
4. **Company Classification Edge Codes:** `ULC` appears in some third-party sources as an alias for `ULL` and is kept `unconfirmed`. Any additional legacy/rare MCA classification codes (beyond the 12 verified entries) need official confirmation.
5. **NIC Code Validation:** Only the 5-digit numeric format is checked (with a warning for `00000`); validating codes against the actual official NIC-2008 / NIC-2004 activity table is deferred.
6. **LLPIN Serial `0000` & Prefix Bounds:** Serial `0000` is accepted with a warning pending authoritative MCA documentation. No maximum/current-allocation bound is assumed for the 3-letter LLPIN prefix.
7. **CIN Serial `000000`:** Assumed invalid as a placeholder 6-digit ROC serial number; adjust if authoritative MCA data ever contains `000000`.
8. **Early Incorporation Years:** `1850` is used strictly as an informational warning threshold (`EARLY_INCORPORATION_YEAR`), not a rejection cutoff.
9. **Batch Routing Heuristic:** Short strings that match neither LLPIN-like patterns nor CIN-like length/prefix patterns return `kind: null` (`UNRECOGNIZED_IDENTIFIER_FORMAT`) rather than forcing an inaccurate CIN/LLPIN error.
10. **No Live MCA Check:** All validation is strictly local/structural (`verificationStatus: 'not_performed'`).
Searched site:mca.gov.in OR site:pib.gov.in ROC restructuring February 2026 CIN state code DC UW MR ME WR
Searched MCA India official CIN code "PN" Pune "TZ" Coimbatore "LA" Ladakh "TG" "TS" Telangana
Edited normalize.ts
Edited index.ts
Edited types.ts
Edited stateCodes.ts
Edited classifications.ts
Edited index.ts
Edited stateCodes.ts
Edited classifications.ts
Edited types.ts
Created llpinFormat.ts
Edited cin.ts
Edited llpin.ts
Edited batch.ts
Edited index.ts
Edited normalize.test.ts
Edited lookups.test.ts
Edited cin.test.ts
Edited llpin.test.ts
Edited batch.test.ts
Ran run build, lint, and unit tests

Milestone 3 fixes across normalization, lookup evidence metadata, structural validity vs. recognition separation, shared LLPIN formatting, modular CIN validation, batch routing, input limits, and expanded Vitest suites are complete. I am running `npm run build`, `npm run lint`, and `npm test` now and will share the actual outputs once finished.

Edited normalize.ts
Ran run build, lint, and unit tests

Removed the unused `eslint-disable` comment in `src/utils/normalize.ts` and re-ran `npm run build`, `npm run lint`, and `npm test` to ensure zero warnings. Waiting for completion.

Milestone 3 is complete. All six priority areas from the code review have been addressed in the existing repository with zero frontend changes or new dependencies.

---

### Changed & Added Files

#### Utilities (`src/utils/`)
- [normalize.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/normalize.ts) — Added `toAsciiUpperCase()`, `hasNonAscii()`, and `hasNonPrintableOrNonAscii()`; updated `normalizeIdentifier()` to trim standard whitespace and uppercase **only** ASCII `a`–`z` (never folding Unicode letters like `ſ`, `ı`, `K`, `ﬁ`, or `ß`).
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/index.ts) — Exported the new helpers.

#### Lookup Data (`src/data/`)
- [types.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/types.ts) — Added `'provisional'` to `LookupStatus`, added `EvidenceSourceType` (`'official_mca' | 'official_secondary' | 'third_party_only' | 'unverified'`), and added `evidenceType`, `source`, and `lastVerified` to `LookupEntry`.
- [stateCodes.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/stateCodes.ts) — Added `PROVISIONAL_STATE_CODES`, added source/date/evidence metadata to all entries, switched `lookupStateCode()` to ASCII-only key normalization (zero external imports), and updated code categorization (details below).
- [classifications.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/classifications.ts) — Added `PROVISIONAL_CLASSIFICATION_CODES`, added source/date/evidence metadata to all entries, and switched `lookupListingStatus()` and `lookupClassificationCode()` to ASCII-only key normalization.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/index.ts) — Exported `PROVISIONAL_STATE_CODES`, `PROVISIONAL_CLASSIFICATION_CODES`, and `EvidenceSourceType`.

#### Validation Engine (`src/engine/`)
- [types.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/types.ts) — Added `DEFAULT_MAX_INPUT_LENGTH = 256`, `DEFAULT_MAX_BATCH_LINES = 100_000`, `RecognitionStatus`, strict string-literal union `ValidationIssueCode`, `isStructurallyValid` and `recognitionStatus` on `BaseValidationResult`, `ValidationInputOptions`, `maxBatchLines` on `BatchValidationOptions`, and expanded `BatchValidationSummary` counters.
- [llpinFormat.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/llpinFormat.ts) — **New shared module** exporting LLPIN regex patterns, `parseStrictLlpin()`, and `looksLikeLlpin()` for reuse by both `llpin.ts` and `batch.ts`.
- [cin.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/cin.ts) — Split into small helper functions (`resolveReferenceYear`, `validateListingStatusSegment`, `validateNicSegment`, `validateLookupCodeSegment`, `validateIncorporationYearSegment`, `validateRegistrationNumberSegment`, `buildCinSegments`, `worstRecognitionStatus`), separated `isStructurallyValid` from `recognitionStatus`, added `NON_ASCII_CHARACTERS` and `INPUT_TOO_LONG` checks, and validated `referenceYear`.
- [llpin.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/llpin.ts) — Reused `parseStrictLlpin()` from `llpinFormat.ts`, added `isStructurallyValid`, `recognitionStatus: 'not_applicable'`, `NON_ASCII_CHARACTERS` and `INPUT_TOO_LONG` checks, and explicit handling for consecutive hyphens (`AAA--1234`).
- [batch.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/batch.ts) — Reused `looksLikeLlpin()` from `llpinFormat.ts`, tightened `detectIdentifierKind()`, excluded structurally invalid input from duplicate tracking, added explicit `NON_ASCII_CHARACTERS` / `INPUT_TOO_LONG` unknown results, enforced configurable `maxInputLength` and `maxBatchLines`, and populated the expanded summary counters.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/index.ts) — Exported new constants, helpers, and types.

#### Tests (`tests/`)
- [normalize.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/utils/normalize.test.ts) — Expanded from 3 → 5 tests.
- [lookups.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/data/lookups.test.ts) — Updated and expanded from 7 → 8 tests.
- [cin.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/cin.test.ts) — Updated and expanded from 14 → 16 tests.
- [llpin.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/llpin.test.ts) — Expanded from 6 → 8 tests.
- [batch.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/engine/batch.test.ts) — Updated and expanded from 4 → 6 tests.

---

### Summary of Corrections

1. **Separated structural validity from code recognition (Priority 1):**
   - `isStructurallyValid`: true whenever character set, length, and segment formats are valid.
   - `recognitionStatus`: `'recognized' | 'historical' | 'provisional' | 'unconfirmed' | 'unknown' | 'not_applicable'` (worst status across listing/state/classification codes).
   - `verificationStatus`: always `'not_performed'` (no live MCA check).
   - Correctly formatted unknown/unconfirmed codes (`ZZ`, `ZZZ`, `CG`, `ULC`) now keep `isStructurallyValid: true`, emit a **warning** instead of a structural error, and set `isValid: false` (never silently recognized).
   - `BatchValidationSummary` now tracks `structurallyValidCount`, `structurallyInvalidCount`, `recognizedCount`, `historicalCount`, `provisionalCount`, and `unrecognizedCodeCount` separately alongside `validCount` and `invalidCount`.
2. **Corrected jurisdiction lookup data & evidence metadata (Priority 2):**
   - `DC`, `UW`, `MR`, `ME`, `WR`, and `LA`: moved to `PROVISIONAL_STATE_CODES` (`status: 'provisional'`, `evidenceType: 'third_party_only'`). Accepted structurally with `PROVISIONAL_JURISDICTION_CODE` warning rather than hard-rejected.
   - `PN`, `TZ`, `DD`, `DN`, `OR`, `TG`, `UA`, `UR`: kept in `HISTORICAL_STATE_CODES` with explicit `evidenceType`, `source`, and `lastVerified`. `PN`, `TZ`, and `UR` marked `'third_party_only'`.
   - `TS`: kept in `VERIFIED_STATE_CODES` (`evidenceType: 'official_secondary'`, notes coexistence with `TG`).
   - `CG`: kept in `UNCONFIRMED_STATE_CODES` (`evidenceType: 'third_party_only'`, notes `CT` is the standard CIN code); structurally valid CINs using `CG` are flagged as unconfirmed rather than structurally malformed.
   - No year-based rules are imposed on any jurisdiction code, and no third-party site is presented as official MCA confirmation.
3. **Fixed Unicode normalization (Priority 3):**
   - Replaced `String.prototype.toUpperCase()` with ASCII-only `toAsciiUpperCase()` so `ſ` (`U+017F`), `ı` (`U+0131`), `K` (`U+212A`), `ﬁ` (`U+FB01`), and `ß` never fold into ASCII characters.
   - Validators explicitly reject non-ASCII characters (including zero-width spaces `\u200B` and en dashes `–`) with `NON_ASCII_CHARACTERS`.
4. **Improved batch routing & duplicate handling (Priority 4):**
   - Removed the broad `length >= 12` CIN fallback. Now routes to CIN only when length is 21 (without `:`) or input matches `/^[LU]\d/` without whitespace.
   - `HELLO WORLD FOO`, `LLPIN: AAA-1234`, `AA1234`, `AAA-1234,`, and `"AAA-1234"` return explicit errors without silently stripping labels, quotes, punctuation, or surrounding text.
   - Duplicate tracking now runs **only** on `result.isStructurallyValid === true` entries, so repeated invalid junk is never counted as a duplicate.
5. **Added edge cases & configurable limits (Priority 5):**
   - Added `resolveReferenceYear()`: invalid values (`NaN`, `Infinity`, `-1`, `0`, `2026.5`, `10000`) emit `INVALID_REFERENCE_YEAR` instead of bypassing future-year checks.
   - Added `DEFAULT_MAX_INPUT_LENGTH = 256` (`options.maxInputLength`) and `DEFAULT_MAX_BATCH_LINES = 100_000` (`options.maxBatchLines`, throws `RangeError` when exceeded).
   - Handled consecutive hyphens (`AAA--1234`), zero-width spaces, tabs, en dashes, trailing commas, quotes, trailing newlines, and large batches.
6. **Maintainability (Priority 6):**
   - Extracted shared LLPIN patterns/parsers into [llpinFormat.ts](file:///c:/Users/tugan/filesure-cin-checker/src/engine/llpinFormat.ts).
   - Decomposed `validateCin()` into focused single-purpose helpers.
   - Replaced untyped `string` issue codes with strict string-literal union `ValidationIssueCode`.
   - Kept dependency direction intact: `components` → `engine` → `data` / `utils` (with `data` and `utils` as pure leaf layers).

---

### New & Updated Test Coverage
- **Unicode / normalization:** `ſLN0001`, `aaſ1234`, `ı`, `K`, `ﬁ`, `ß`, zero-width space `\u200B`, en dash `–`, tabs, and ASCII key safety on lookup helpers.
- **Lookup metadata:** `provisional` status for `DC`, `UW`, `MR`, `ME`, `WR`, `LA`; `evidenceType`, `source`, and `lastVerified` required on every entry; non-overlapping partitions across all four state buckets.
- **CIN edge cases:** provisional codes tested with pre-2026 year `2019` (no year cutoff), unconfirmed `CG`/`ULC` and unknown `ZZ`/`ZZZ` staying structurally valid, `referenceYear` values (`NaN`, `Infinity`, `-1`, `0`, `2026.5`, `10000`, default current year), tabs, non-ASCII chars, trailing comma, and `maxInputLength`.
- **LLPIN edge cases:** `ſLN0001`, `aaſ1234`, `AıA-1234`, `KAA-1234`, `AAA\u200B1234`, `AAA–1234`, `AAA\t1234`, `AAA--1234`, `AAA-1234,`, `"AAA-1234"`, and `maxInputLength`.
- **Batch edge cases:** `HELLO WORLD FOO` (repeated — not counted as duplicate), `LLPIN: AAA-1234`, `AA1234`, `AAA-1234,`, `"AAA-1234"`, trailing newline, provisional/historical/unrecognized summary counts, `maxBatchLines` throwing `RangeError`, 50,000-character line returning `INPUT_TOO_LONG`, and 5,002-line batch.

---

### Actual Verification Output

```text
> filesure-cin-checker@0.0.0 build
> tsc -b && vite build

vite v6.4.6 building for production...
transforming...
✓ 2258 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.47 kB │ gzip:  0.30 kB
dist/assets/index-F3ChYiLL.css    1.37 kB │ gzip:  0.69 kB
dist/assets/index-CFiTRExl.js   230.21 kB │ gzip: 72.33 kB
✓ built in 5.75s
---LINT---

> filesure-cin-checker@0.0.0 lint
> eslint .

---TEST---

> filesure-cin-checker@0.0.0 test
> vitest run


 RUN  v4.1.12 C:/Users/tugan/filesure-cin-checker

 ✓ tests/utils/normalize.test.ts (5 tests) 14ms
 ✓ tests/data/lookups.test.ts (8 tests) 29ms
 ✓ tests/engine/llpin.test.ts (8 tests) 18ms
 ✓ tests/engine/cin.test.ts (16 tests) 37ms
 ✓ tests/engine/batch.test.ts (6 tests) 78ms

 Test Files  5 passed (5)
      Tests  43 passed (43)
   Start at  22:27:11
   Duration  1.61s (transform 1.35s, setup 0ms, import 2.48s, tests 176ms, environment 2ms)
```

*(Note: After the first run showed 1 unused `eslint-disable` warning in `src/utils/normalize.ts`, that directive was removed and all three commands were re-run cleanly with 0 errors and 0 warnings.)*

---

### Remaining Uncertain Research Claims
1. **No bundled primary `mca.gov.in` code table:** Standard codes are labeled `'official_secondary'`; replacing them with a primary official MCA source snapshot in `research/` would strengthen `evidenceType` to `'official_mca'`.
2. **2026 RoC restructuring codes (`DC`, `UW`, `MR`, `ME`, `WR`):** Third-party compliance sources consistently associate these with the bifurcated RoC offices effective 16 Feb 2026, but direct official MCA notification text explicitly enumerating these 2-letter CIN codes is not bundled in this repo — hence `'provisional'` with `'third_party_only'`.
3. **Ladakh (`LA`), RoC Pune (`PN`), RoC Coimbatore (`TZ`), and `UR`:** Kept as `'provisional'` / `'historical'` with `'third_party_only'` evidence until directly verified against authoritative MCA documentation or real certificates.
4. **Aliases `CG` and `ULC`:** Kept `'unconfirmed'` pending any official MCA evidence distinguishing them from `CT` and `ULL`.
5. **NIC & serial edge cases:** NIC `00000` and LLPIN serial `0000` emit warnings without hard rejection; CIN serial `000000` is rejected as an invalid 6-digit registration number.
6. **Batch routing caveat:** A 21-character non-CIN string containing no `:` (such as a random 21-character token) is still routed to `validateCin()` so genuine 21-char CIN attempts with typos receive segment-level diagnostics; non-CIN strings of other lengths are routed cleanly to `kind: null`.
7. **Missing research file:** `research/CIN-LLPIN-Format-Research.md` remains absent from `research/`.
Edited index.html
Created csv.ts
Created resultFilters.ts
Created samples.ts
Edited index.ts
Edited index.ts
Created Header.tsx
Created MethodologyModal.tsx
Created BatchInputPanel.tsx
Created StatusBadge.tsx
Edited StatusBadge.tsx
Created SummaryCards.tsx
Created ResultsToolbar.tsx
Created ResultsTable.tsx
Created ResultsCards.tsx
Created EmptyState.tsx
Edited index.ts
Ran remove Milestone 1 AppShell placeholder
Edited App.tsx
Edited index.css
Edited App.css
Created csvAndFilters.test.ts
Ran run build, lint, and unit tests

Milestone 4 responsive frontend, CSV export, filters, methodology modal, and utility tests are built. I am running `npm run build`, `npm run lint`, and `npm test` now, and then I will run a live browser verification pass with screenshots.

Canceled start Vite preview server
Used tool: invoke_subagent

Build, lint, and all 46 unit tests passed with zero errors or warnings. I started the preview server and launched a browser verification pass to test the full desktop and mobile user flows and capture screenshots. I will share the complete summary once it finishes.

Analyzed final_step_28.png
Killed task Start Vite preview server

Milestone 4 is complete. The responsive FileSure CIN & LLPIN Validator frontend is built on top of the existing validation engine with **zero new dependencies**, **zero engine changes**, and no deployment performed.

---

### Changed & Added Files

#### Components (`src/components/`)
- [Header.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/Header.tsx) — Sticky top bar with FileSure branding (`ShieldCheck` mark), local-check pill, and accessible `About & Methodology` dialog trigger.
- [MethodologyModal.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/MethodologyModal.tsx) — Accessible modal (`role="dialog"`, `aria-modal="true"`, Escape & backdrop dismiss, focus management) explaining structural checks, Unicode safety, privacy, batch limits, live MCA non-verification disclaimer, and the recognition status legend.
- [BatchInputPanel.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/BatchInputPanel.tsx) — Multiline `<textarea>` with live non-empty line counter, `Validate`, `Load Sample`, and `Clear` buttons, `Ctrl+Enter` / `Cmd+Enter` shortcut, and inline `role="alert"` error banner for empty submissions or `RangeError` input-limit exceptions.
- [SummaryCards.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/SummaryCards.tsx) — 4 KPI cards (`tabular-nums`): **Total identifiers** (excluding empty lines, showing CIN/LLPIN/unrecognized/duplicate breakdown), **Structurally valid** (recognized/historical/provisional breakdown), **Structurally invalid** (plus warning count), and **Needs review / unrecognized** (provisional + unconfirmed/unknown, noting historical count separately).
- [StatusBadge.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/StatusBadge.tsx) — Distinct pill badges for `KindBadge`, `StructuralValidityBadge`, `RecognitionBadge` (`Recognized`, `Historical`, `Provisional`, `Unconfirmed`, `Unknown`, `N/A`), and `DuplicateBadge` (`Duplicate of #N`).
- [ResultsToolbar.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/ResultsToolbar.tsx) — Search input, identifier type filter (`All`, `CIN`, `LLPIN`, `Unrecognized`), status filter (`Structurally valid`, `Structurally invalid`, `Recognized`, `Historical`, `Provisional`, `Unconfirmed / unknown`, `All needs review`, `With warnings`, `Duplicates only`), reset button, live match counter, and `Export CSV (N)` button.
- [ResultsTable.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/ResultsTable.tsx) — Desktop scrollable 14-column table displaying line `#`, original input (with duplicate badge), type, normalized identifier, structure, recognition, listing status, NIC, jurisdiction (with status note when not verified), year, classification (with status note when not verified), registration number, LLPIN prefix/serial (noting unhyphenated normalization), and stacked errors/warnings.
- [ResultsCards.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/ResultsCards.tsx) — Mobile/tablet (`< 900px`) card layout exposing every field, badge, duplicate indicator, and error/warning cleanly without horizontal page overflow.
- [EmptyState.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/EmptyState.tsx) — Pre-validation empty state with a `Load synthetic sample batch` CTA.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/components/index.ts) — Barrel export for all UI components.
- Removed obsolete Milestone 1 placeholder `src/components/AppShell.tsx`.

#### Helpers, Sample Data & App Entry
- [csv.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/csv.ts) — RFC 4180 CSV serializer (`batchEntriesToCsv`, `escapeCsvCell`) with spreadsheet formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r` prefixes) and all validation/metadata columns including `MCA Verification Status`.
- [resultFilters.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/resultFilters.ts) — Pure `filterBatchEntries()` helper for search, type, and status filtering.
- [samples.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/samples.ts) — Synthetic `SYNTHETIC_SAMPLE_BATCH` covering recognized, lowercase, duplicate, blank-line, historical (`OR`), provisional (`DC`), unconfirmed (`CG`), unknown (`ZZ`), malformed CIN, hyphenated/unhyphenated/duplicate LLPIN, serial `0000`, internal space, and labeled-junk lines.
- [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/index.ts) & [index.ts](file:///c:/Users/tugan/filesure-cin-checker/src/data/index.ts) — Exported new helpers and sample constant.
- [App.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/App.tsx) — Thin orchestrator wiring `validateBatch()`, `try/catch` limit handling, filters, CSV download, modal state, hero (`"Validate Indian Corporate Identifiers."`), compliance disclaimer banner, and footer.
- [index.css](file:///c:/Users/tugan/filesure-cin-checker/src/index.css) & [App.css](file:///c:/Users/tugan/filesure-cin-checker/src/App.css) — Minimalist white/slate compliance SaaS palette, deep navy typography (`#0f172a`), restrained blue accent (`#1d4ed8`), tabular numerals, monospace codes, clear focus-visible outlines, and responsive breakpoints (`1024px`, `899px`, `639px`).
- [index.html](file:///c:/Users/tugan/filesure-cin-checker/index.html) — Updated `<title>` and added `<meta name="description">`.

#### Tests
- [csvAndFilters.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/utils/csvAndFilters.test.ts) — 3 new tests covering CSV escaping/formula-injection safety, empty-line exclusion & `not_performed` column in CSV export, and filtering by type, status, duplicates, and search text.

#### Unchanged
- `src/engine/*`, `src/data/stateCodes.ts`, `src/data/classifications.ts`, `package.json`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`.

---

### Actual Verification Output

```text
> filesure-cin-checker@0.0.0 build
> tsc -b && vite build

vite v6.4.6 building for production...
transforming...
✓ 2280 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.68 kB │ gzip:  0.43 kB
dist/assets/index-Bn3ALwR7.css   15.67 kB │ gzip:  3.64 kB
dist/assets/index-2NG7ASoa.js   283.39 kB │ gzip:  85.31 kB
✓ built in 6.13s
---LINT---

> filesure-cin-checker@0.0.0 lint
> eslint .

---TEST---

> filesure-cin-checker@0.0.0 test
> vitest run


 RUN  v4.1.12 C:/Users/tugan/filesure-cin-checker

 ✓ tests/data/lookups.test.ts (8 tests) 39ms
 ✓ tests/utils/normalize.test.ts (5 tests) 17ms
 ✓ tests/utils/csvAndFilters.test.ts (3 tests) 21ms
 ✓ tests/engine/llpin.test.ts (8 tests) 26ms
 ✓ tests/engine/cin.test.ts (16 tests) 50ms
 ✓ tests/engine/batch.test.ts (6 tests) 95ms

 Test Files  6 passed (6)
      Tests  46 passed (46)
   Start at  22:31:33
   Duration  1.79s (transform 1.71s, setup 0ms, import 3.54s, tests 248ms, environment 2ms)
```

---

### Manual Browser Verification (`http://127.0.0.1:4173`)
Verified via the browser subagent against `vite preview` (stopped cleanly after inspection):
- **Initial empty state (1440×900):** Hero title, MCA non-verification disclaimer, empty state, and disabled `Clear` button rendered cleanly.
- **Empty submission error:** Clicking `Validate` on empty input displayed the friendly alert banner.
- **Sample batch validation:** Produced accurate KPI counts (13 total identifiers, 1 empty line excluded, 2 duplicates, 10 structurally valid, 3 structurally invalid, 3 needs review / unrecognized), rendered all 14 table columns, preserved original line numbers (`1–3, 5–14`), and distinguished `Recognized`, `Historical`, `Provisional`, `Unconfirmed`, `Unknown`, `Invalid`, and `Duplicate` badges.
- **Search & filters:** Verified `"karnataka"` search (`1 of 13`), `LLPIN` type filter (`4 of 13`), `Provisional codes` status filter (`1 of 13`), and `Reset`.
- **About & Methodology modal:** Opened cleanly, displayed the live MCA disclaimer and status legend, and dismissed on `Escape`.
- **Mobile responsive view (390×844):** Desktop table hidden, 13 mobile result cards rendered, 4 summary cards stacked vertically, no horizontal page overflow.
- **Clear action:** Reset textarea and returned to the empty state.
- **Console errors:** None reported.
- **Minor layout note:** At `1440×900`, the 14-column desktop table scrolls smoothly inside its card wrapper (`~1590px` inside `~1279px` container) with zero page-level overflow.

**Host-verified screenshot:** [final_step_28.png](file:///C:/Users/tugan/.gemini/antigravity/brain/1c81e56e-b336-49f6-a7bc-49c01415d73e/browser_evidence/dcd58833-4d26-4fd7-9adc-2ae762643efb/final_step_28.png) (About & Methodology modal open over the validated light-theme layout). *(Note: only this final screenshot was host-recorded for this verification run; if you'd like to inspect all states interactively in your browser, run `npm run dev` or `npm run preview`.)*

No deployment has been performed. Whenever you're ready, we can review the desktop table column width/density or prepare deployment configuration.
Edited MethodologyModal.tsx
Edited StatusBadge.tsx
Edited BatchInputPanel.tsx
Edited BatchInputPanel.tsx
Edited resultFilters.ts
Edited csv.ts
Edited App.css
Edited App.css
Edited App.css
Edited csvAndFilters.test.ts
Ran run build, lint, and unit tests

I audited the application, fixed four genuine defects (modal focus trap and focus restoration, clearer `Structurally valid`/`Structurally invalid` badge wording on mobile cards, synthetic-sample clarity in the input panel, and `320px` header/filter overflow + formula-prefix/duplicate-search edge cases), and expanded the CSV/filter tests. Running `npm run build`, `npm run lint`, and `npm test` now before running the multi-viewport browser QA pass.

Canceled start Vite preview server
Messaged Browser UI Verifier (browser)

Started the updated production preview server and sent the Milestone 5 QA checklist (320/390/768/1440 viewports, modal focus trap & restoration, combined filters/CSV count, input-limit error handling, and wording/console checks) to the browser verifier. Waiting for results.

Analyzed final_step_49.png
Killed task Start Vite preview server

Milestone 5 final QA is complete. The audit identified and fixed 5 focused defects (zero redesign, zero new dependencies, no engine changes, no deployment performed).

---

### Defects Found & Fixes Made

1. **Modal focus trap, scroll lock & focus restoration** — [MethodologyModal.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/MethodologyModal.tsx)
   - *Defect:* Opening the `About & Methodology` dialog moved initial focus inside, but `Tab` could escape behind the backdrop, background scroll remained unlocked, and closing did not return focus to the trigger button.
   - *Fix:* Added `Tab` / `Shift+Tab` focus trapping inside the dialog, temporary `document.body.style.overflow = 'hidden'`, and focus restoration to the previously focused trigger button on close.
2. **Ambiguous bare `"Valid"` / `"Invalid"` badge on mobile cards** — [StatusBadge.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/StatusBadge.tsx)
   - *Defect:* Without table column headers on mobile cards, a green `Valid` badge could be casually misread as implying legal/company validity rather than structural format validity.
   - *Fix:* Updated `StructuralValidityBadge` labels to `"Structurally valid"` and `"Structurally invalid"`.
3. **Synthetic sample labeling in the input panel** — [BatchInputPanel.tsx](file:///c:/Users/tugan/filesure-cin-checker/src/components/BatchInputPanel.tsx)
   - *Defect:* The input area did not explicitly clarify that the `Load Sample` button inserts synthetic fixtures rather than real MCA records.
   - *Fix:* Updated `#batch-input-hint` and added a descriptive `title` on `Load Sample`.
4. **Edge-case hardening in CSV export & search** — [csv.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/csv.ts), [resultFilters.ts](file:///c:/Users/tugan/filesure-cin-checker/src/utils/resultFilters.ts)
   - *Defect:* Leading spaces before spreadsheet formula characters (`"  =SUM(...)"`) bypassed the formula-prefix check, and typing `"duplicate"` in search did not match duplicate rows.
   - *Fix:* Extended `FORMULA_PREFIX_PATTERN` to `/^[=+\-@\t\r]|^ +[=+\-@]/` and included `'duplicate'` in the search haystack when `entry.isDuplicate` is true.
5. **Narrow mobile (`320px`) header, select & long-token overflow safety** — [App.css](file:///c:/Users/tugan/filesure-cin-checker/src/App.css)
   - *Fix:* Added `max-width: 100%` on `.form-select`, `overflow-wrap: anywhere` on `.issue-item`, full-width flexible filter selects at `<= 639px`, reduced container padding on small screens, and compact header button sizing at `<= 400px`.

Also expanded [csvAndFilters.test.ts](file:///c:/Users/tugan/filesure-cin-checker/tests/utils/csvAndFilters.test.ts) with tests for embedded newlines in CSV cells, leading-space formula neutralization, filtered CSV export, combined type + status + search filters, and `"duplicate"` search matching.

---

### Automated Verification Output

```text
> filesure-cin-checker@0.0.0 build
> tsc -b && vite build

vite v6.4.6 building for production...
transforming...
✓ 2280 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.68 kB │ gzip:  0.43 kB
dist/assets/index-omg6z_oF.css   15.91 kB │ gzip:  3.71 kB
dist/assets/index-3Lumg0N9.js   284.26 kB │ gzip:  85.57 kB
✓ built in 6.34s
---LINT---

> filesure-cin-checker@0.0.0 lint
> eslint .

---TEST---

> filesure-cin-checker@0.0.0 test
> vitest run


 RUN  v4.1.12 C:/Users/tugan/filesure-cin-checker

 ✓ tests/utils/normalize.test.ts (5 tests) 12ms
 ✓ tests/data/lookups.test.ts (8 tests) 34ms
 ✓ tests/utils/csvAndFilters.test.ts (3 tests) 20ms
 ✓ tests/engine/llpin.test.ts (8 tests) 22ms
 ✓ tests/engine/cin.test.ts (16 tests) 55ms
 ✓ tests/engine/batch.test.ts (6 tests) 84ms

 Test Files  6 passed (6)
      Tests  46 passed (46)
   Start at  22:38:33
   Duration  1.59s (transform 1.65s, setup 0ms, import 3.23s, tests 228ms, environment 2ms)
```

---

### Live Browser QA Summary (`http://127.0.0.1:4173`, stopped after QA)

| QA Area | Result | Evidence |
| :--- | :--- | :--- |
| Console health (`1440x900`) | **PASS** | HTTP 200; 0 console errors or warnings |
| Synthetic sample & blank-line counts | **PASS** | 13 total identifiers, line `#4` blank excluded, original line numbers preserved (`1–3, 5–14`), duplicates correctly flagged |
| Badge wording & MCA disclaimers | **PASS** | Badges read `"Structurally valid"` / `"Structurally invalid"`; no wording implies live MCA registration or active-status verification |
| Combined filters & search | **PASS** | `CIN` + `All needs review` + `"cg"` → 1 row (`U45200CG2020PTC000321`, `Export CSV (1)`); `LLPIN` + `"duplicate"` → 1 row (`#11`, `AAA-1234`, `Duplicate of #10`); `Reset` restored 13/13 |
| CSV escaping & filtered export | **PASS** | Unit-tested commas, quotes, newlines, `=`, `+`, `-`, `@`, and leading-space formula prefixes; exported CSV strictly reflects active filtered rows |
| Input limit handling | **PASS** | 300-char line + valid `AAA-1234` returned `INPUT_TOO_LONG` on line `#1` and `Structurally valid` on line `#2` with no crash or page overflow |
| Modal keyboard / focus handling | **PASS** | Initial focus on Close button; `Tab` / `Shift+Tab` trapped inside dialog; `Escape` closed modal and restored focus to `"About & Methodology"` |
| Responsive overflow (`320`, `390`, `768`, `1440`) | **PASS** | `0px` page-level horizontal scroll displacement at all 4 viewports; mobile cards rendered at `320px`/`390px`/`768px`, scrollable table inside wrapper at `1440px` |

**Host-verified screenshot (`320px` mobile view):** [final_step_49.png](file:///C:/Users/tugan/.gemini/antigravity/brain/1c81e56e-b336-49f6-a7bc-49c01415d73e/browser_evidence/dcd58833-4d26-4fd7-9adc-2ae762643efb/final_step_49.png) — confirms single-row header with visible focus ring, zero horizontal overflow, hero layout, and synthetic-sample disclaimer.

---

### Known Limitations
1. **No live MCA verification:** All validation is strictly local and structural (`verificationStatus: 'not_performed'`).
2. **Research file absent / third-party codes:** `research/CIN-LLPIN-Format-Research.md` is not present in the workspace; `DC`, `UW`, `MR`, `ME`, `WR`, and `LA` remain `'provisional'` (third-party evidence only), `CG` and `ULC` remain `'unconfirmed'`, and established tables are marked `'official_secondary'` rather than bundled primary `mca.gov.in` documents.
3. **Desktop 14-column table scroll:** At `1440px`, the full 14-column table scrolls horizontally inside its rounded card container (`~1637px` table width) without affecting page scroll.
4. **CSV download & extreme batch UI test:** CSV serialization and filtering are unit-tested, and `RangeError` for `> 100,000` lines is unit-tested in `batch.test.ts` and caught in `App.tsx`, though downloading the CSV file and pasting 100,001 lines directly into the browser textarea were not exercised through the OS download dialog / browser clipboard.
5. **No deployment performed:** Ready whenever you want to review deployment setup (e.g., Vercel/Netlify static build for `dist/`).
Analyzed package.json:L1-33
Ran audit privacy APIs and list source files
Analyzed index.html:L1-17
Ran verify exact lookup table entry counts
Edited README.md
Created CIN-LLPIN-Format-Research.md
Ran verify git status and evidence counts
Edited CIN-LLPIN-Format-Research.md

Error: Individual quota reached. Please upgrade your subscription to increase your limits. Resets in 166h33m11s. (Error ID: 34371b2f-6bda-4821-9617-608f17776063-270)