---
name: san-diego-civil-checklist
version: 1.0.0
applies_to: C101, C102, C103, and every later San Diego civil sheet
authorities: City of San Diego DSD Drainage Design Manual; Street Design Manual; Storm Water Standards DS-560 and BMP Design Manual; County of San Diego PDS Grading Ordinance; Watershed Protection Ordinance (WPO); California Construction General Permit (SWPPP / WPCP)
audit: demo/sheet-audit.lsp
---

# SAN DIEGO CIVIL PRE-SUBMITTAL CHECKLIST

> Mandatory before any San Diego civil sheet is generated or saved. This file is the plan-check QA list. `sheet-audit.lsp` searches placed text for the tokens in Section 4 and blocks `QSAVE` on a miss.

Each token must sit inside one TEXT, MTEXT, or ATTRIB string. The audit does not join neighboring lines. Earthwork quantities and impervious areas are still single strings so the balance check can read them.

## 1. Governing codes and standards

Use this section for City of San Diego DSD grading and storm-water review, and for County of San Diego PDS when the parcel is unincorporated.

- [ ] City of San Diego DSD Drainage Design Manual.
- [ ] City of San Diego Street Design Manual where the work touches the public right-of-way.
- [ ] City of San Diego Storm Water Standards, including form `DS-560` and the BMP Design Manual.
- [ ] County of San Diego PDS Grading Ordinance and Watershed Protection Ordinance (WPO) for unincorporated sites.
- [ ] California Construction General Permit. A `SWPPP` is required when disturbed area is 1 acre or more. A `WPCP` is required when the permit applies below that acreage and the jurisdiction still requires a plan.
- [ ] The sheet states which jurisdiction's notes it uses: City DSD, County PDS, or both. A copied City note on a County-only site fails the sheet.
- [ ] The sheet is an automated draft until the design professional seals `PE-SEAL-PLACEHOLDER`.

Canonical line:

```
DSD DRAINAGE MANUAL. DS-560. PDS GRADING ORDINANCE. WPO.
```

## 2. Required sheets

### 2.1 C101 — Title, notes, and earthwork

- [ ] Basis of bearings is named (record map, deed, or GNSS tie).
- [ ] Vertical benchmark is named: `NAVD88` or the local monument identifier, with the published elevation. Blank or `TBD` fails the save.
- [ ] FEMA flood zone designation is stated (`X`, `AE`, `A`, `VE`, or the zone that applies). Blank or `TBD` fails the save.
- [ ] Earthwork table lists Cut, Fill, Import, and Export in cubic yards.
- [ ] The table balances: Cut + Import = Fill + Export. A remainder fails the save.
- [ ] General grading notes and erosion-control notes match the jurisdiction (City DSD or County PDS).
- [ ] Rainy-season erosion-control notes are present. A missing rainy-season note fails the save.

Canonical lines:

```
BASIS OF BEARINGS.
VERTICAL BENCHMARK: NAVD88.
FEMA FLOOD ZONE.
EARTHWORK: CUT / FILL / IMPORT / EXPORT.
RAINY-SEASON EROSION CONTROL.
```

Use the local monument name in place of `NAVD88` when that is the project benchmark. The token `VERTICAL BENCHMARK` is still required.

Balance identity the audit evaluates, in cubic yards:

```
CUT + IMPORT = FILL + EXPORT
```

### 2.2 C102 — Precise grading and utilities

- [ ] Existing spot elevations and proposed spot elevations are both shown. A proposed grade without the existing grade at the same point fails the sheet.
- [ ] Pad elevations are labeled.
- [ ] Drainage away from the foundation is at least 2% on impervious surfaces and 5% on pervious surfaces.
- [ ] Retaining walls show top-of-wall and toe elevations.
- [ ] Water and sewer laterals show pipe size and invert elevation at the tie-in. Blank or `TBD` invert fails the save.

Canonical lines:

```
EXISTING SPOT ELEVATION. PROPOSED SPOT ELEVATION.
PAD ELEVATION.
DRAIN 2% IMPERVIOUS / 5% PERVIOUS.
TOP OF WALL. TOE OF WALL.
WATER LATERAL. SEWER LATERAL. INVERT.
```

### 2.3 C103 — Storm water BMP and municipal details

- [ ] Pre-project and post-project impervious area table, in square feet, including net new impervious area.
- [ ] `DS-560` storm-water intake result: standard project or Priority Development Project (PDP).
- [ ] PDP threshold check uses `2,500 SQ FT` and `5,000 SQ FT` as stated on the sheet. Crossing either threshold without `DS-560` BMP details on `C103` fails the save.
- [ ] Municipal BMP, trench, and curb-outlet details are drawn when the intake says they apply.

Canonical lines:

```
PRE-PROJECT IMPERVIOUS. POST-PROJECT IMPERVIOUS.
DS-560 STORM WATER INTAKE.
PDP THRESHOLD: 2,500 SQ FT / 5,000 SQ FT.
BMP DETAIL.
```

### 2.4 Hard QSAVE failure triggers

`bpl:audit-before-save` calls `_.QSAVE` only when `QA-RESULT PASS`. Any trigger below prints `NOTE FAIL` and quits the console with `_N`.

- [ ] Vertical benchmark is blank or `TBD`. `NOTE FAIL BENCHMARK`.
- [ ] FEMA flood zone is blank or `TBD`. `NOTE FAIL FEMA`.
- [ ] Earthwork does not satisfy Cut + Import = Fill + Export. `NOTE FAIL EARTHWORK-BALANCE`.
- [ ] Net new impervious area crosses the `2,500 SQ FT` or `5,000 SQ FT` PDP threshold and `C103` has no `DS-560` BMP detail. `NOTE FAIL PDP-BMP`.
- [ ] Rainy-season erosion-control notes are missing. `NOTE FAIL RAINY-SEASON`.

### 2.5 Titleblock and stamp

Zone D on every civil sheet:

- [ ] `BUILDPLUMBLEVEL` firm name and San Diego location.
- [ ] Sheet number (`C101`, `C102`, `C103`, …) and sheet title.
- [ ] Scale, date, drawn-by, and status.
- [ ] `PE-SEAL-PLACEHOLDER` with "sign before issue".
- [ ] `READY FOR PE STAMP` only after the audit in Section 4 passes.
- [ ] Code line cites the drainage manual or grading ordinance that applies, plus `DS-560` when storm water is in scope.
- [ ] Revision block is present even when the first issue has no revisions.
- [ ] Block `BUILD-PLUMB-LEVEL-LOGO` is inserted at (31.00, 21.50).

## 3. Sheet-by-sheet pass

### C101 — Title, notes, and earthwork

- [ ] Basis of bearings, vertical benchmark, FEMA zone.
- [ ] Earthwork table balances.
- [ ] City DSD or County PDS grading notes, including rainy-season erosion control.

### C102 — Precise grading and utilities

- [ ] Existing and proposed spots, pad elevations, 2% / 5% drainage.
- [ ] Retaining wall top and toe.
- [ ] Water and sewer lateral size and invert.

### C103 — Storm water BMP and municipal details

- [ ] Pre- and post-project impervious table and net new area.
- [ ] `DS-560` intake and the 2,500 / 5,000 square-foot PDP check.
- [ ] BMP, trench, and curb-outlet details when the threshold requires them.

### Later C-sheets

- [ ] Section 4.1 tokens are on the sheet before save.
- [ ] Add sheet-specific patterns to `bpl:audit-rules` in `demo/sheet-audit.lsp` when the sheet introduces a new table. Do not save on the common list alone if the new sheet's titleblock id is not checked.

## 4. Automated audit rules

`demo/sheet-audit.lsp` is read-only. It writes `demo/audit-<dwgname>.txt`.

- Each rule prints `NOTE PASS <id>` or `NOTE FAIL <id>`.
- `NOTE-FAILS` is the fail count. `QA-RESULT PASS` or `QA-RESULT FAIL` closes the note block.
- `bpl:audit-before-save` runs that audit and calls `_.QSAVE` only when `QA-RESULT PASS`. A fail quits the console with `_N` so the script's `_Y` cannot save the sheet.
- Standalone check (no save): load `demo/sheet-audit.scr` through `accoreconsole.exe`. That script does not set `*bpl-audit-no-autorun*`.
- Build scripts set `*bpl-audit-no-autorun*` to T, load this file, then call `bpl:audit-before-save`, so the audit does not run twice.

Patterns are AutoLISP `wcmatch` patterns. A comma that is not escaped is OR. A comma that is part of the text is escaped with a backtick inside the pattern.

Forbidden patterns fail when any text entity matches. Required patterns fail when no text entity matches. Earthwork and PDP rules read the numeric cells. They still print `NOTE FAIL` and block `QSAVE` through the same gate.

### 4.1 Every civil sheet

| id | Pattern | Gate |
| --- | --- | --- |
| DRAINAGE-MANUAL | `*DRAINAGE MANUAL*` | Required |
| DS-560 | `*DS-560*` | Required |
| JURISDICTION | `*SAN DIEGO*` | Required |
| JURISDICTION-NOTES | `*CITY DSD*,*COUNTY PDS*` | Required |
| FIRM | `*BUILDPLUMBLEVEL*` | Required |
| SEAL | `*PE-SEAL-PLACEHOLDER*` | Required |
| QA-BADGE | `*READY FOR PE STAMP*` | Required |
| TBD-FORBIDDEN | `*TBD*` | Forbidden |

`JURISDICTION-NOTES` passes when the sheet names the agency whose notes it uses. `TBD` in the benchmark, flood zone, invert, or area cell fails `TBD-FORBIDDEN`.

### 4.2 C101 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*C101*` |
| BEARINGS | `*BASIS OF BEARINGS*` |
| BENCHMARK | `*VERTICAL BENCHMARK*` |
| NAVD | `*NAVD88*,*LOCAL MONUMENT*` |
| FEMA | `*FEMA FLOOD ZONE*` |
| EARTHWORK | `*CUT*FILL*IMPORT*EXPORT*` |
| RAINY-SEASON | `*RAINY-SEASON EROSION CONTROL*` |

`EARTHWORK-BALANCE`: read Cut, Fill, Import, and Export in cubic yards and fail unless Cut + Import = Fill + Export. `NOTE FAIL EARTHWORK-BALANCE`.

`BENCHMARK` or `FEMA` with an empty value, or `TBD`, fails even when the header token is present.

### 4.3 C102 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*C102*` |
| EXISTING-SPOT | `*EXISTING SPOT*` |
| PROPOSED-SPOT | `*PROPOSED SPOT*` |
| PAD | `*PAD ELEVATION*` |
| SLOPE-IMPERV | `*2% IMPERVIOUS*` |
| SLOPE-PERV | `*5% PERVIOUS*` |
| WALL-TOP | `*TOP OF WALL*` |
| WALL-TOE | `*TOE OF WALL*` |
| WATER-LATERAL | `*WATER LATERAL*` |
| SEWER-LATERAL | `*SEWER LATERAL*` |
| INVERT | `*INVERT*` |

### 4.4 C103 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*C103*` |
| PRE-IMPERV | `*PRE-PROJECT IMPERVIOUS*` |
| POST-IMPERV | `*POST-PROJECT IMPERVIOUS*` |
| PDP | `` *2`,500 SQ FT*,*5`,000 SQ FT* `` |
| BMP | `*BMP DETAIL*` |

The `2,500` and `5,000` commas are escaped in the pattern so `wcmatch` treats them as literal commas.

`PDP-BMP`: if net new impervious area is greater than or equal to 2,500 square feet, or greater than or equal to 5,000 square feet, `C103` must contain `*DS-560*` and `*BMP DETAIL*`. Otherwise print `NOTE FAIL PDP-BMP`.
