---
name: san-diego-architectural-checklist
version: 1.0.0
applies_to: A0.1, A1.0, A2.0, A5.0, and every later San Diego architectural sheet
authorities: 2025 CRC; 2025 CBC; 2025 CALGreen (CGBSC); California Energy Code Title 24 Part 6; City of San Diego DSD IB-140 and ADU Submittal Checklist; County of San Diego PDS
audit: demo/sheet-audit.lsp
---

# SAN DIEGO ARCHITECTURAL PRE-SUBMITTAL CHECKLIST

> Mandatory before any San Diego architectural sheet is generated or saved. This file is the plan-check QA list. `sheet-audit.lsp` searches placed text for the tokens in Section 4 and blocks `QSAVE` on a miss.

Each token must sit inside one TEXT, MTEXT, or ATTRIB string. The audit does not join neighboring lines.

## 1. City of San Diego DSD — Architectural Submittal

Use this section for City of San Diego Development Services Department review of residential and ADU architectural sheets. Check every box that applies to the sheet. A floor-plan sheet still carries the code-edition line; a cover sheet still carries the zoning table with numbers, not blanks.

### 1.1 Governing codes and standards

- [ ] 2025 California Residential Code (CRC) for dwellings and ADUs on the prescriptive path.
- [ ] 2025 California Building Code (CBC) where the design is not fully under the CRC.
- [ ] 2025 CALGreen, California Green Building Standards Code (CGBSC), on `A5.0`.
- [ ] California Energy Code, Title 24, Part 6, including the `CF1R` registration block on `A5.0`.
- [ ] City of San Diego DSD Information Bulletin IB-140 where the parcel is Wildland-Urban Interface (WUI) or Very High Fire Hazard Severity Zone (VHFHSZ).
- [ ] City of San Diego DSD ADU Submittal Checklist for an accessory dwelling unit.
- [ ] County of San Diego PDS guidelines when the parcel is in the unincorporated county. Use Section 2 with this section.

### 1.2 Submittal completeness

- [ ] Scope is residential or ADU, and the titleblock names County & City of San Diego.
- [ ] The set includes `A0.1` Cover / Code Summary, `A1.0` Site & Roof Plan, `A2.0` Floor Plan & Schedules, and `A5.0` CALGreen Mandatory Measures.
- [ ] The sheet is an automated draft until the design professional seals `PE-SEAL-PLACEHOLDER`. Notes say to seal and sign before permit submittal.
- [ ] North arrow, graphic scale, and sheet title are on every plan sheet.

### 1.3 A0.1 — Cover and code summary

- [ ] Governing code edition block cites the 2025 CRC and/or 2025 CBC actually used. City sheets may read `2025/2026 CBC / CRC` when both cycles are cited.
- [ ] A Vicinity Map frame is drawn and titled. The frame is not an empty rectangle.
- [ ] A Sheet Index lists `A0.1`, `A1.0`, `A2.0`, and `A5.0`.
- [ ] The zoning table has Zoning, FAR, Lot Coverage, and Building Height. Every value cell is a number or a named district. Zero `TBD` placeholders.

Canonical lines, one string each:

```
GOVERNING CODES: 2025 CRC / 2025 CBC / CALGREEN / TITLE 24.
VICINITY MAP.
SHEET INDEX.
ZONING / FAR / LOT COVERAGE / BUILDING HEIGHT.
```

### 1.4 A1.0 — Site and roof plan

- [ ] Property lines are drawn and labeled.
- [ ] Required setback and provided setback are both stated for each yard. A required number without the provided number fails the sheet.
- [ ] Utility tie-in points (water, sewer, electrical) are called out.
- [ ] Roof slope and drainage arrows are on the roof plan.
- [ ] Coastal overlay and WUI / VHFHSZ are each called out as in-zone or not in zone. A silent site plan fails.

Canonical line:

```
COASTAL OVERLAY. WUI/VHFHSZ.
```

### 1.5 A2.0 — Floor plan and schedules

- [ ] Egress windows state the net clear opening: `5.7 SQ FT` for upper floors and `5.0 SQ FT` for the grade floor.
- [ ] Safety glazing locations are tagged to `CRC R308.4`.
- [ ] Interconnected smoke and CO detector locations are shown on the plan.
- [ ] The Window/Door Schedule row mark matches every window and door tag on the plan. A plan tag with no schedule row fails the sheet.

Canonical lines:

```
EGRESS: 5.7 SQ FT UPPER / 5.0 SQ FT GRADE FLOOR.
TEMPERED GLAZING: CRC R308.4.
SMOKE AND CO DETECTORS: INTERCONNECTED.
WINDOW/DOOR SCHEDULE.
```

### 1.6 A5.0 — CALGreen and Title 24

- [ ] CALGreen residential mandatory measures checklist is on the sheet, with each measure marked, not left blank.
- [ ] Title 24 `CF1R` compliance registration block is on the sheet, including the registration identifier. `TBD` in that block fails the sheet.

Canonical lines:

```
CALGREEN RESIDENTIAL MANDATORY MEASURES.
CF1R COMPLIANCE REGISTRATION.
```

### 1.7 Hard QSAVE failure triggers

`bpl:audit-before-save` calls `_.QSAVE` only when `QA-RESULT PASS`. Any trigger below prints `NOTE FAIL` and quits the console with `_N`.

- [ ] FAR or lot coverage cell is blank or contains `TBD`.
- [ ] Egress net-clear note (`5.7 SQ FT` / `5.0 SQ FT`) is missing on `A2.0`.
- [ ] Tempered glazing note `CRC R308.4` is missing on `A2.0`.
- [ ] Title 24 `CF1R` block is missing on `A5.0`.
- [ ] `WUI` or `VHFHSZ` is flagged in-zone and Chapter 7A ignition-resistant assembly notes are missing.

In-zone flag canonical line, used only when the parcel is inside the zone:

```
WUI/VHFHSZ: CHAPTER 7A IGNITION-RESISTANT ASSEMBLY.
```

Out-of-zone canonical line:

```
WUI/VHFHSZ: NOT IN ZONE.
```

The audit treats `*WUI*` or `*VHFHSZ*` without `*CHAPTER 7A*` and without `*NOT IN ZONE*` as `NOTE FAIL WUI-7A`.

## 2. County of San Diego PDS — Architectural Submittal

Use this section with City Section 1 when the parcel is in the unincorporated county.

### 2.1 PDS guidelines

- [ ] The titleblock names County of San Diego PDS as well as the City when the set is dual-jurisdiction, or County only when the site is unincorporated.
- [ ] Setbacks, height, and lot coverage on `A0.1` and `A1.0` match the PDS zone, not a City base-zone assumption copied forward.
- [ ] ADU sheets cite the County ADU rules actually applied, in addition to the City ADU Submittal Checklist when the site is in the City.

### 2.2 Fire and coastal overlays

- [ ] VHFHSZ and fire-district notes follow the County fire authority having jurisdiction when the site is unincorporated.
- [ ] Coastal overlay is marked not applicable when the parcel is outside the coastal zone. The callout is still present.

### 2.3 Titleblock and stamp

Zone D on every architectural sheet:

- [ ] `BUILDPLUMBLEVEL` firm name and San Diego location.
- [ ] Sheet number (`A0.1`, `A1.0`, `A2.0`, `A5.0`, …) and sheet title.
- [ ] Scale, date, drawn-by, and status.
- [ ] `PE-SEAL-PLACEHOLDER` with "sign before issue".
- [ ] `READY FOR PE STAMP` only after the audit in Section 4 passes.
- [ ] Code line cites 2025 CRC/CBC, CALGreen, and Title 24.
- [ ] Revision block is present even when the first issue has no revisions.
- [ ] Block `BUILD-PLUMB-LEVEL-LOGO` is inserted at (31.00, 21.50).

## 3. Sheet-by-sheet pass

### A0.1 — Cover and code summary

- [ ] Code edition block, Vicinity Map frame, Sheet Index, and the zoning / FAR / lot coverage / height table.
- [ ] No `TBD` in the zoning table.

### A1.0 — Site and roof plan

- [ ] Property lines, required and provided setbacks, utility tie-ins, roof slope, drainage arrows.
- [ ] Coastal and WUI / VHFHSZ callout, plus Chapter 7A notes when the site is in zone.

### A2.0 — Floor plan and schedules

- [ ] Egress areas, `CRC R308.4`, smoke and CO detectors.
- [ ] Window/Door Schedule marks match the plan tags.

### A5.0 — CALGreen and Title 24

- [ ] CALGreen residential mandatory measures checklist.
- [ ] `CF1R` compliance registration block with a registration identifier, not `TBD`.

### Later A-sheets

- [ ] Section 4.1 tokens are on the sheet before save.
- [ ] Add sheet-specific patterns to `bpl:audit-rules` in `demo/sheet-audit.lsp` when the sheet introduces a new schedule or callout. Do not save on the common list alone if the new sheet's titleblock id is not checked.

## 4. Automated audit rules

`demo/sheet-audit.lsp` is read-only. It writes `demo/audit-<dwgname>.txt`.

- Each rule prints `NOTE PASS <id>` or `NOTE FAIL <id>`.
- `NOTE-FAILS` is the fail count. `QA-RESULT PASS` or `QA-RESULT FAIL` closes the note block.
- `bpl:audit-before-save` runs that audit and calls `_.QSAVE` only when `QA-RESULT PASS`. A fail quits the console with `_N` so the script's `_Y` cannot save the sheet.
- Standalone check (no save): load `demo/sheet-audit.scr` through `accoreconsole.exe`. That script does not set `*bpl-audit-no-autorun*`.
- Build scripts set `*bpl-audit-no-autorun*` to T, load this file, then call `bpl:audit-before-save`, so the audit does not run twice.

Patterns are AutoLISP `wcmatch` patterns. A comma that is not escaped is OR. A comma that is part of the text is escaped with a backtick inside the pattern.

Forbidden patterns fail when any text entity matches. Required patterns fail when no text entity matches.

### 4.1 Every architectural sheet

| id | Pattern | Gate |
| --- | --- | --- |
| CODE-YEAR | `*2025*CRC*,*2025*CBC*` | Required |
| CALGREEN | `*CALGREEN*` | Required |
| TITLE-24 | `*TITLE 24*` | Required |
| JURISDICTION | `*SAN DIEGO*` | Required |
| FIRM | `*BUILDPLUMBLEVEL*` | Required |
| SEAL | `*PE-SEAL-PLACEHOLDER*` | Required |
| QA-BADGE | `*READY FOR PE STAMP*` | Required |
| TBD-FORBIDDEN | `*TBD*` | Forbidden |

`TBD-FORBIDDEN` is the hard fail for a blank stand-in. A zoning, FAR, lot-coverage, height, or `CF1R` cell that reads `TBD` blocks `QSAVE`.

### 4.2 A0.1 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*A0.1*` |
| VICINITY | `*VICINITY MAP*` |
| SHEET-INDEX | `*SHEET INDEX*` |
| ZONING-TABLE | `*ZONING*` |
| FAR | `*FAR*` |
| LOT-COVERAGE | `*LOT COVERAGE*` |
| BUILDING-HEIGHT | `*BUILDING HEIGHT*` |

`FAR` and `LOT-COVERAGE` still fail the sheet when the value cell is empty, even if the header token is present. An empty value is treated as `TBD-FORBIDDEN`.

### 4.3 A1.0 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*A1.0*` |
| PROPERTY-LINE | `*PROPERTY LINE*` |
| SETBACK-REQUIRED | `*REQUIRED SETBACK*` |
| SETBACK-PROVIDED | `*PROVIDED SETBACK*` |
| UTILITY-TIE | `*UTILITY TIE*` |
| ROOF-SLOPE | `*ROOF SLOPE*` |
| DRAINAGE | `*DRAINAGE*` |
| OVERLAY | `*COASTAL*` |
| WUI | `*WUI*,*VHFHSZ*` |

Conditional rule `WUI-7A`: if a text entity matches `*WUI*` or `*VHFHSZ*` and no text entity matches `*CHAPTER 7A*` or `*NOT IN ZONE*`, print `NOTE FAIL WUI-7A`.

### 4.4 A2.0 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*A2.0*` |
| EGRESS-UPPER | `*5.7 SQ FT*` |
| EGRESS-GRADE | `*5.0 SQ FT*` |
| TEMPERED | `*CRC R308.4*` |
| SMOKE-CO | `*SMOKE*CO*` |
| OPENING-SCHED | `*WINDOW/DOOR SCHEDULE*` |

Every window and door tag on the plan must equal a schedule mark. A tag with no schedule row prints `NOTE FAIL TAG-SCHEDULE`.

### 4.5 A5.0 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*A5.0*` |
| CALGREEN-LIST | `*MANDATORY MEASURES*` |
| CF1R | `*CF1R*` |

Missing `CF1R` prints `NOTE FAIL CF1R` and blocks `QSAVE`.
