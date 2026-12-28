# CIN & LLPIN Format Research and Implementation Notes

**Document Date:** 2026-12-28
**Purpose:** Documents the exact structural specifications, lookup tables, evidence classifications, normalization rules, uncertainties, and out-of-scope cases implemented in FileSure (`src/engine/`, `src/data/`, and `src/utils/`).

> **Accuracy Statement:** This document reflects the **actual implemented code** as of Milestone 5 QA. It does **not** fabricate official Ministry of Corporate Affairs (MCA) citations, URLs, or verification claims. Where a source could not be directly verified from a primary `mca.gov.in` document in this repository, that limitation is stated explicitly.

---

## 1. Evidence Classification Framework

Every lookup entry in `src/data/stateCodes.ts` and `src/data/classifications.ts` stores four metadata fields (`LookupEntry` in `src/data/types.ts`):

- `status`: `'verified' | 'historical' | 'provisional' | 'unconfirmed'`
- `evidenceType`: `'official_mca' | 'official_secondary' | 'third_party_only' | 'unverified'`
- `source`: Plain-text description of the source basis
- `lastVerified`: ISO date string (`'2026-12-28'`)

| Evidence Type | Meaning in This Repository | Count in Code |
| :--- | :--- | :--- |
| `official_mca` | Directly backed by a primary official `mca.gov.in` code table bundled/verified in this repo. | **0** (none bundled) |
| `official_secondary` | Widely replicated established MCA CIN code lists across secondary Indian corporate compliance references. | **53** (34 verified states + 5 historical states + 2 listing statuses + 12 verified classifications) |
| `third_party_only` | Reported in third-party compliance/registry guides; direct official MCA CIN specification not verified in this repo. | **11** (3 historical sub-jurisdiction/legacy states + 6 provisional states + 1 unconfirmed state alias + 1 unconfirmed classification alias) |
| `unverified` | Reserved for entries with no supporting reference yet. | **0** |

*Important:* Third-party articles and secondary compliance guides are **never** labeled as `official_mca`.

---

## 2. CIN 21-Character Structure (`src/engine/cin.ts`)

An Indian Corporate Identification Number (CIN) is validated as a fixed **21-character ASCII alphanumeric** string (`CIN_LENGTH = 21`). Character indices below are 0-based (JavaScript `slice(start, end)`) alongside 1-based positions.

| Segment Key | 1-Based Positions | 0-Based Slice | Length | Structural Rule Implemented | Issue Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `listingStatus` | 1 | `[0, 1)` | 1 | Must exist in `LISTING_STATUS_CODES` (`L` or `U`). | Error: `INVALID_LISTING_STATUS` |
| `nicCode` | 2–6 | `[1, 6)` | 5 | Must match `/^\d{5}$/`. `00000` is structurally valid with a warning. | Error: `INVALID_NIC_CODE`; Warning: `ZERO_NIC_CODE` |
| `stateCode` | 7–8 | `[6, 8)` | 2 | Must match `/^[A-Z]{2}$/`. Looked up in `STATE_CODES` (`verified`, `historical`, `provisional`, `unconfirmed`, or unknown). | Error: `INVALID_JURISDICTION_FORMAT`; Warnings: `HISTORICAL_JURISDICTION_CODE`, `PROVISIONAL_JURISDICTION_CODE`, `UNCONFIRMED_JURISDICTION_CODE`, `UNKNOWN_JURISDICTION_CODE` |
| `incorporationYear` | 9–12 | `[8, 12)` | 4 | Must match `/^\d{4}$/`, be `>= 1`, and be `<= referenceYear` (default: current calendar year). Years `< 1850` are **not** rejected — they emit an informational warning only. | Errors: `INVALID_INCORPORATION_YEAR`, `FUTURE_INCORPORATION_YEAR`, `INVALID_REFERENCE_YEAR`; Warning: `EARLY_INCORPORATION_YEAR` |
| `companyType` | 13–15 | `[12, 15)` | 3 | Must match `/^[A-Z]{3}$/`. Looked up in `COMPANY_CLASSIFICATION_CODES`. | Error: `INVALID_CLASSIFICATION_FORMAT`; Warnings: `HISTORICAL_CLASSIFICATION_CODE`, `PROVISIONAL_CLASSIFICATION_CODE`, `UNCONFIRMED_CLASSIFICATION_CODE`, `UNKNOWN_CLASSIFICATION_CODE` |
| `registrationNumber` | 16–21 | `[15, 21)` | 6 | Must match `/^\d{6}$/` and must not be `'000000'`. | Error: `INVALID_REGISTRATION_NUMBER` |

### `referenceYear` Guard
If `options.referenceYear` is provided, it must satisfy `Number.isInteger(candidate) && candidate >= 1 && candidate <= 9999`. Invalid values (including `NaN`, `Infinity`, floats, `0`, negative numbers, and `> 9999`) emit `INVALID_REFERENCE_YEAR` rather than silently bypassing the future-year check.

---

## 3. LLPIN Structure (`src/engine/llpin.ts`, `src/engine/llpinFormat.ts`)

An Indian Limited Liability Partnership Identification Number (LLPIN) is validated using shared patterns in `src/engine/llpinFormat.ts`:

- **Accepted forms:**
  - Hyphenated: `AAA-1234` (8 characters total)
  - Unhyphenated: `AAA1234` (7 characters total)
- **Strict pattern:** `/^([A-Z]{3})(-?)(\d{4})$/`
- **Canonical output:** Always `AAA-1234` (`normalized` and `metadata.canonicalFormat`).
- **Extracted metadata (only what LLPIN encodes):**
  - `prefix`: 3 uppercase ASCII letters
  - `serialNumber`: 4 ASCII digits
  - `canonicalFormat`: `${prefix}-${serialNumber}`
  - `hadHyphen`: boolean
- **Non-encoded metadata:** LLPIN does **not** encode state, incorporation year, NIC code, listing status, or company classification; FileSure never invents these fields.
- **Serial `0000`:** Structurally **accepted** with warning `ZERO_SERIAL_NUMBER` because no authoritative MCA rule prohibiting `0000` has been verified in this repo.
- **Rejected inputs:** Empty input (`EMPTY_INPUT`), length `> maxInputLength` (`INPUT_TOO_LONG`), non-ASCII characters (`NON_ASCII_CHARACTERS`), internal whitespace (`INTERNAL_WHITESPACE`), disallowed characters (`INVALID_CHARACTERS`), consecutive hyphens such as `AAA--1234` (`INVALID_LLPIN_FORMAT`), invalid lengths (`INVALID_LENGTH`), and malformed patterns (`INVALID_LLPIN_FORMAT`).
- **`recognitionStatus`:** Always `'not_applicable'`.

---

## 4. Lookup Tables Implemented

### 4.1 Listing Status (`src/data/classifications.ts` — 2 entries)

| Code | Label | Status | Evidence Type |
| :--- | :--- | :--- | :--- |
| `L` | Listed | `verified` | `official_secondary` |
| `U` | Unlisted | `verified` | `official_secondary` |

### 4.2 State / Jurisdiction Codes (`src/data/stateCodes.ts` — 49 entries total)

No year-based rules are imposed on any jurisdiction code.

#### Verified (`VERIFIED_STATE_CODES` — 34 entries, `evidenceType: 'official_secondary'`)
`AN` (Andaman and Nicobar Islands), `AP` (Andhra Pradesh), `AR` (Arunachal Pradesh), `AS` (Assam), `BR` (Bihar), `CH` (Chandigarh), `CT` (Chhattisgarh), `DL` (Delhi), `GA` (Goa), `GJ` (Gujarat), `HP` (Himachal Pradesh), `HR` (Haryana), `JH` (Jharkhand), `JK` (Jammu and Kashmir), `KA` (Karnataka), `KL` (Kerala), `LD` (Lakshadweep), `MH` (Maharashtra), `ML` (Meghalaya), `MN` (Manipur), `MP` (Madhya Pradesh), `MZ` (Mizoram), `NL` (Nagaland), `OD` (Odisha), `PB` (Punjab), `PY` (Puducherry), `RJ` (Rajasthan), `SK` (Sikkim), `TN` (Tamil Nadu), `TR` (Tripura), `TS` (Telangana — coexists with `TG`), `UP` (Uttar Pradesh), `UT` (Uttarakhand), `WB` (West Bengal).

#### Historical / Sub-Jurisdictional (`HISTORICAL_STATE_CODES` — 8 entries)
Structurally valid; emits `HISTORICAL_JURISDICTION_CODE` warning.

| Code | Label | Evidence Type | Successor Code | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `DD` | Daman and Diu | `official_secondary` | — | Merged with Dadra and Nagar Haveli in 2020; retained in legacy CINs. |
| `DN` | Dadra and Nagar Haveli | `official_secondary` | — | Merged with Daman and Diu in 2020; retained in legacy CINs. |
| `OR` | Odisha (Legacy: Orissa) | `official_secondary` | `OD` | Legacy code observed prior to `OD`. |
| `PN` | Maharashtra (RoC Pune) | `third_party_only` | — | Sub-jurisdiction code reported for RoC Pune alongside `MH`. |
| `TG` | Telangana | `official_secondary` | `TS` | Both `TG` and `TS` appear in Telangana CIN records; verify against master data. |
| `TZ` | Tamil Nadu (RoC Coimbatore) | `third_party_only` | — | Sub-jurisdiction code reported for RoC Coimbatore alongside `TN`. |
| `UA` | Uttarakhand (Legacy: Uttaranchal) | `official_secondary` | `UT` | Former code observed before `UT`. |
| `UR` | Uttarakhand (Legacy) | `third_party_only` | `UT` | Legacy code reported in older Uttarakhand CIN records prior to `UT`. |

#### Provisional (`PROVISIONAL_STATE_CODES` — 6 entries, `evidenceType: 'third_party_only'`)
Structurally valid; emits `PROVISIONAL_JURISDICTION_CODE` warning. **Not officially confirmed.**

| Code | Label | Notes |
| :--- | :--- | :--- |
| `DC` | Delhi-II (provisional RoC restructuring code) | Third-party sources associate `DC` with ROC Delhi-II after the 16 Feb 2026 restructuring. Direct MCA CIN specification not verified in this repo. |
| `LA` | Ladakh (provisional) | Reported in third-party references for UT Ladakh under RoC Jammu; direct official MCA table not verified in this repo. |
| `ME` | Maharashtra / Nagpur (provisional RoC restructuring code) | Third-party sources associate `ME` with ROC Nagpur after the 16 Feb 2026 restructuring. Direct MCA CIN specification not verified in this repo. |
| `MR` | Maharashtra / Mumbai-II (provisional RoC restructuring code) | Third-party sources associate `MR` with ROC Mumbai-II after the 16 Feb 2026 restructuring. Direct MCA CIN specification not verified in this repo. |
| `UW` | Uttar Pradesh / Noida (provisional RoC restructuring code) | Third-party sources associate `UW` with ROC Noida after the 16 Feb 2026 restructuring. Direct MCA CIN specification not verified in this repo. |
| `WR` | West Bengal / Kolkata-II (provisional RoC restructuring code) | Third-party sources associate `WR` with ROC Kolkata-II after the 16 Feb 2026 restructuring. Direct MCA CIN specification not verified in this repo. |

#### Unconfirmed (`UNCONFIRMED_STATE_CODES` — 1 entry, `evidenceType: 'third_party_only'`)
Structurally valid 21-char CIN, but **`isValid: false`** with warning `UNCONFIRMED_JURISDICTION_CODE`.

| Code | Label | Successor Code | Notes |
| :--- | :--- | :--- | :--- |
| `CG` | Chhattisgarh (unconfirmed alias) | `CT` | Common/GST state abbreviation; standard CIN references list `CT`. |

### 4.3 Company Classification Codes (`src/data/classifications.ts` — 13 entries total)

#### Verified (`VERIFIED_CLASSIFICATION_CODES` — 12 entries, `evidenceType: 'official_secondary'`)
`FLC` (Financial Lease Company – Public), `FTC` (Subsidiary of a Foreign Company), `GAP` (General Association – Public), `GAT` (General Association – Private), `GOI` (Government of India Company), `NPL` (Not-for-Profit License Company – Section 8), `OPC` (One Person Company), `PLC` (Public Limited Company), `PTC` (Private Limited Company), `SGC` (State Government Company), `ULL` (Public Company with Unlimited Liability), `ULT` (Private Company with Unlimited Liability).

#### Historical & Provisional
- `HISTORICAL_CLASSIFICATION_CODES`: **0 entries** (reserved).
- `PROVISIONAL_CLASSIFICATION_CODES`: **0 entries** (reserved).

#### Unconfirmed (`UNCONFIRMED_CLASSIFICATION_CODES` — 1 entry, `evidenceType: 'third_party_only'`)
Structurally valid 21-char CIN, but **`isValid: false`** with warning `UNCONFIRMED_CLASSIFICATION_CODE`.

| Code | Label | Successor Code | Notes |
| :--- | :--- | :--- | :--- |
| `ULC` | Public Company with Unlimited Liability (unconfirmed alias) | `ULL` | Appears in select third-party articles instead of `ULL`; may be an alias or typo. |

---

## 5. Normalization & ASCII-Only Validation (`src/utils/normalize.ts`)

1. **Standard whitespace trimming:** `raw.trim()` strips leading/trailing spaces, tabs, and newlines. Zero-width characters such as `\u200B` are **not** stripped by `trim()`, so they remain visible to the non-ASCII validator.
2. **ASCII-only uppercasing (`toAsciiUpperCase`):** Uses `/[a-z]/g` instead of `String.prototype.toUpperCase()`. This prevents Unicode case-folding spoofs such as:
   - Latin small letter long s `ſ` (`U+017F`) → would otherwise fold to ASCII `S`
   - Dotless i `ı` (`U+0131`) → preserved and rejected
   - Kelvin sign `K` (`U+212A`) → preserved and rejected
   - Ligature `ﬁ` (`U+FB01`) / sharp s `ß` (`U+00DF`) → preserved and rejected
3. **Explicit rejection:** `hasNonAscii()` detects any code unit `> 0x7F` (including `ſ`, zero-width spaces `\u200B`, en dashes `–`, and curly quotes) and triggers `NON_ASCII_CHARACTERS`.
4. **No silent stripping:** Internal whitespace, labels (`LLPIN: AAA-1234`), quotes (`"AAA-1234"`), and trailing punctuation (`AAA-1234,`) are never removed automatically.

Lookup helpers in `src/data/` (`lookupStateCode`, `lookupListingStatus`, `lookupClassificationCode`) independently perform ASCII-only uppercasing and own-property checks (`Object.prototype.hasOwnProperty.call`) so prototype keys like `toString` and `constructor` return `null`.

---

## 6. Structural Validity vs. Recognition vs. MCA Verification

FileSure keeps three orthogonal dimensions separate on every `ValidationResult`:

| Dimension | Field | Purpose |
| :--- | :--- | :--- |
| **Structural validity** | `isStructurallyValid: boolean` | Conformance to ASCII character set, length, and fixed segment formats. Unknown or unconfirmed 2-letter/3-letter codes do **not** make a properly formatted 21-char CIN structurally invalid. |
| **Code recognition** | `recognitionStatus` | Worst status across embedded CIN lookup fields (`unknown` > `unconfirmed` > `provisional` > `historical` > `recognized`), or `'not_applicable'` for LLPIN / unrecognized input. |
| **MCA verification** | `verificationStatus` | Always `'not_performed'`. No live MCA check is performed. |

The convenience flag `isValid` is `true` only when `isStructurallyValid === true`, `errors.length === 0`, and `recognitionStatus` is `'recognized'`, `'historical'`, `'provisional'`, or `'not_applicable'`. Unconfirmed/unknown codes therefore keep `isStructurallyValid: true` while setting `isValid: false`.

---

## 7. Batch Routing, Limits & Duplicate Tracking (`src/engine/batch.ts`)

- **Default limits:** `DEFAULT_MAX_INPUT_LENGTH = 256` characters per line (returns `INPUT_TOO_LONG`); `DEFAULT_MAX_BATCH_LINES = 100_000` lines per batch (throws `RangeError`, caught by the UI).
- **Routing (`detectIdentifierKind`):**
  - Routed to `validateLlpin()` when `looksLikeLlpin()` matches strict (`AAA-1234` / `AAA1234`), internal whitespace/hyphen (`AAA 1234`), short hyphenated numeric candidates (`/^[A-Z]{2,4}-\d{1,5}$/`), or consecutive hyphens (`/^[A-Z]{3}-{2,}\d{4}$/`).
  - Routed to `validateCin()` when length is `21` without `:`, or when input matches `/^[LU]\d/` without whitespace.
  - Otherwise returns `UnknownValidationResult` (`kind: null`, `UNRECOGNIZED_IDENTIFIER_FORMAT` or `NON_ASCII_CHARACTERS`).
- **Duplicate detection:** Runs in `O(n)` using `Map<string, number>` keyed on `result.normalized`, **only** for entries where `isStructurallyValid === true`. Repeated malformed or unrecognized junk is never counted as a duplicate.
- **Line preservation:** Splits on `\r\n`, `\r`, or `\n`; preserves exact `raw` string and 1-based `lineNumber`; excludes empty/whitespace-only lines from `summary.nonEmptyLines`.

---

## 8. Known Uncertainties & Assumptions

1. **No bundled official `mca.gov.in` master code table:** All `'verified'` entries carry `evidenceType: 'official_secondary'` rather than `'official_mca'`.
2. **2026 RoC restructuring codes (`DC`, `UW`, `MR`, `ME`, `WR`):** Multiple third-party compliance articles associate these codes with bifurcated RoC offices effective 16 February 2026. The restructuring itself does not confirm these 2-letter codes in an official bundled MCA CIN schema, so they remain `'provisional'`.
3. **Merged Union Territory codes (`DD`, `DN`):** Dadra and Nagar Haveli and Daman and Diu merged in 2020. Whether new incorporations use `DN`, `DD`, or a new code has not been verified from official MCA documentation; both remain `'historical'`.
4. **Telangana codes (`TG`, `TS`):** Both appear in real-world records. `TS` is tagged `'verified'` and `TG` `'historical'` with coexistence notes; no incorporation-year cutoff is enforced.
5. **Sub-jurisdiction codes (`PN`, `TZ`, `UR`) and `LA`:** Evidence available in this session came from third-party references only.
6. **Classification alias `ULC`:** Kept `'unconfirmed'` pending authoritative verification of whether it is an issued MCA code or a third-party alias/typo for `ULL`.
7. **NIC code `00000`:** Emits a warning only; no hard rejection rule is imposed without authoritative evidence.
8. **CIN registration serial `000000`:** Assumed invalid as a placeholder 6-digit ROC serial number; revisit if authoritative MCA records ever contain `000000`.
9. **LLPIN serial `0000`:** Accepted with a warning rather than rejected because no authoritative MCA prohibition has been confirmed.
10. **Pre-`1850` incorporation years:** `1850` is used strictly as an informational warning threshold (`EARLY_INCORPORATION_YEAR`), not an official MCA minimum.
11. **Batch routing caveat:** Any 21-character string without `:` is routed to `validateCin()` so genuine 21-character CIN typos receive segment-level diagnostics.

---

## 9. Explicitly Out of Scope

- Live MCA master-data lookups, registration status (`Active`, `Strike Off`, `Amalgamated`), or company name matching.
- Verification of director DINs, registered office addresses, or RoC district boundaries.
- Validation of 5-digit NIC codes against the official NIC-2008 / NIC-2004 industry tables.
- Validation of check digits (Indian CIN and LLPIN formats do not include a documented checksum algorithm in this implementation).
- Automatic extraction of identifiers from free-form prose, PDFs, or labeled strings (`LLPIN: AAA-1234`).
- Enforcing year-based state/RoC code transition rules without official MCA rules.
- Foreign Company Registration Numbers (FCRN) or any non-CIN/non-LLPIN identifiers.

---

## 10. References & Source Verification Notes

Web searches conducted during development (**accessed 2026-12-28**) returned redirect wrapper links rather than stable direct canonical URLs, and no primary `mca.gov.in` CIN code-table file is stored in this repository. To avoid fabricating URLs or overstating source authority, sources are listed honestly by publisher/domain and verification status:

| Source / Domain | Topic Referenced | Evidence Level | Verification Note |
| :--- | :--- | :--- | :--- |
| Press Information Bureau (`pib.gov.in`) | MCA 2026 RoC bifurcation / restructuring announcements (effective 16 Feb 2026) | Official announcement (secondary to CIN code schema) | Announcement context surfaced via search; direct URL not archived in repo, and restructuring announcement alone does not establish `DC`/`UW`/`MR`/`ME`/`WR` as CIN codes. |
| `falconebiz.com` | State/RoC CIN codes (`TG`/`TS`, `OR`/`OD`, `UR`/`UT`, `PN`, `TZ`, `DC`, `UW`, `MR`, `ME`, `WR`) | `third_party_only` | Direct canonical URL not verified in repo; not an official MCA specification. |
| `companysregistration.com` | State/RoC CIN codes including sub-jurisdiction and 2026 restructuring discussions | `third_party_only` | Direct canonical URL not verified in repo; not an official MCA specification. |
| `cspratik.com` | 21-character CIN layout, state codes (`DD`, `DN`), company classifications (`FLC`, `FTC`, `GAP`, `GAT`, `GOI`, `NPL`, `OPC`, `PLC`, `PTC`, `SGC`, `ULL`, `ULT`) | `third_party_only` | Direct canonical URL not verified in repo; secondary compliance reference. |
| `indiafilings.com`, `fundraksha.com` | LLPIN `AAA-1234` 3-letter prefix + 4-digit serial structure | `third_party_only` | Direct canonical URLs not verified in repo; serial `0000` prohibition unverified. |
| `asbanka.com`, `protax.co.in`, `taxguru.in`, `incorpx.io`, `myhq.in` | Commentary on 2026 RoC restructuring, `LA` (Ladakh), `TG`/`TS`, and classification codes | `third_party_only` | Direct canonical URLs not verified in repo; treated as secondary/third-party commentary only. |
| Ministry of Corporate Affairs (`mca.gov.in`) | Primary authoritative CIN & LLPIN code tables | **Not verified / not bundled** | No direct `mca.gov.in` code table snapshot is stored or verified in this repository. |
