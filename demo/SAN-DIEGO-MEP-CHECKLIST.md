---
name: san-diego-mep-checklist
version: 1.0.0
applies_to: M101, E101, P101, and every later San Diego mechanical, electrical, and plumbing sheet
authorities: 2025 CMC; 2025 CEC; 2025 CPC; California Energy Code Title 24 Part 6 (CZ-7 and CZ-10); ASHRAE 62.1; ASHRAE 62.2
audit: demo/sheet-audit.lsp
---

# SAN DIEGO MEP PRE-SUBMITTAL CHECKLIST

> Mandatory before any San Diego mechanical, electrical, or plumbing sheet is generated or saved. This file is the plan-check QA list. `sheet-audit.lsp` searches placed text for the tokens in Section 4 and blocks `QSAVE` on a miss.

Each token must sit inside one TEXT, MTEXT, or ATTRIB string. The audit does not join neighboring lines. A plan tag and its schedule row still must use the same mark (`HP-1`, `EF-1`, `WH-1`, `PANEL-A`) so the tag check can pair them.

## 1. Governing codes and standards

Use this section for City of San Diego DSD and County of San Diego PDS mechanical, electrical, and plumbing review.

- [ ] 2025 California Mechanical Code (CMC) on `M101`.
- [ ] 2025 California Electrical Code (CEC) on `E101`.
- [ ] 2025 California Plumbing Code (CPC) on `P101`.
- [ ] 2025 California Energy Code, Title 24, Part 6. Coastal San Diego sheets use Climate Zone `CZ-7`. Inland San Diego sheets use `CZ-10`. The sheet states the zone that applies. A missing zone fails the save.
- [ ] ASHRAE 62.2 for dwelling whole-house mechanical ventilation. ASHRAE 62.1 only when the occupancy is outside the dwelling ventilation standard.
- [ ] The titleblock names County & City of San Diego.
- [ ] The sheet is an automated draft until the design professional seals `PE-SEAL-PLACEHOLDER`.

Canonical line, one string:

```
2025 CMC / CEC / CPC. TITLE 24. CZ-7 / CZ-10.
```

The saved sheet carries the one zone that applies (`CZ-7` or `CZ-10`), not both, unless the set truly spans both zones and says so.

## 2. Required sheets

### 2.1 M101 — Mechanical and Title 24

- [ ] HVAC / heat-pump equipment schedule columns: mark, tonnage, SEER2, HSPF2, MCA, MOCP, voltage, and phase.
- [ ] Every `HP-*` and `EF-*` tag on the plan has a schedule row with the same mark.
- [ ] MCA and MOCP cells are numbers. Blank or `TBD` fails the save.
- [ ] ASHRAE 62.2 whole-house mechanical ventilation calculation table shows the required cfm and the equipment cfm provided.
- [ ] Condensate drain routing is drawn from each cooling coil to the termination, with the trap called out.
- [ ] Title 24 mandatory measures for the stated climate zone (`CZ-7` or `CZ-10`) are listed on the sheet.

Canonical lines:

```
HVAC EQUIPMENT SCHEDULE.
ASHRAE 62.2 WHOLE-HOUSE VENTILATION.
CONDENSATE DRAIN.
TITLE 24 MANDATORY MEASURES.
```

### 2.2 E101 — Electrical and single-line

- [ ] Single-line diagram states service ampacity and the available fault current `AIC`.
- [ ] `AIC` is a number. Blank or `TBD` fails the save.
- [ ] Panel schedules include an automated load summary (connected and demand) per panel.
- [ ] Every `PANEL-*` tag on the plan has a panel-schedule header with the same mark.
- [ ] The panel ampacity on the schedule equals the ampacity shown for that panel on the single-line diagram. A mismatch fails the save.
- [ ] Electric-ready and EV-ready pre-wiring is called out where Title 24 or CALGreen requires it.
- [ ] GFCI and AFCI protection notes name the locations the CEC requires for this dwelling.

Canonical lines:

```
SINGLE-LINE DIAGRAM.
SERVICE AMPACITY. AIC.
PANEL SCHEDULE. LOAD SUMMARY.
EV-READY.
GFCI / AFCI.
```

### 2.3 P101 — Plumbing and riser

- [ ] Water supply fixture unit (`WSFU`) summary and drainage fixture unit (`DFU`) summary are both on the sheet, with the total and the pipe size each total selects.
- [ ] Heat-pump water heater schedule for every `WH-*` tag: model mark, recovery, voltage, thermostatic mixing valve, and seismic strapping.
- [ ] An isometric or riser diagram frame is drawn and titled. The frame is not an empty rectangle.

Canonical lines:

```
WSFU SUMMARY. DFU SUMMARY.
HPWH SCHEDULE. MIXING VALVE. SEISMIC STRAP.
RISER DIAGRAM.
```

### 2.4 Hard QSAVE failure triggers

`bpl:audit-before-save` calls `_.QSAVE` only when `QA-RESULT PASS`. Any trigger below prints `NOTE FAIL` and quits the console with `_N`.

- [ ] A plan tag `HP-*`, `EF-*`, `WH-*`, or `PANEL-*` has no schedule row with the same mark. `NOTE FAIL TAG-SCHEDULE`.
- [ ] An `MCA`, `MOCP`, or `AIC` cell is blank or `TBD`. `NOTE FAIL TBD-FORBIDDEN` or `NOTE FAIL MCA-MOCP` / `NOTE FAIL AIC`.
- [ ] Neither `CZ-7` nor `CZ-10` appears on the sheet. `NOTE FAIL CLIMATE-ZONE`.
- [ ] A panel schedule ampacity does not equal that panel's ampacity on the single-line diagram. `NOTE FAIL AMPACITY-MATCH`.

### 2.5 Titleblock and stamp

Zone D on every MEP sheet:

- [ ] `BUILDPLUMBLEVEL` firm name and San Diego location.
- [ ] Sheet number (`M101`, `E101`, `P101`, …) and sheet title.
- [ ] Scale, date, drawn-by, and status.
- [ ] `PE-SEAL-PLACEHOLDER` with "sign before issue".
- [ ] `READY FOR PE STAMP` only after the audit in Section 4 passes.
- [ ] Code line cites the 2025 CMC, CEC, or CPC that applies, plus Title 24 and the climate zone.
- [ ] Revision block is present even when the first issue has no revisions.
- [ ] Block `BUILD-PLUMB-LEVEL-LOGO` is inserted at (31.00, 21.50).

## 3. Sheet-by-sheet pass

### M101 — Mechanical and Title 24

- [ ] Equipment schedule with tonnage, SEER2, HSPF2, MCA, MOCP, voltage, and phase.
- [ ] ASHRAE 62.2 table, condensate routing, and `CZ-7` or `CZ-10` mandatory measures.
- [ ] Every `HP-*` and `EF-*` tag has a schedule row.

### E101 — Electrical and single-line

- [ ] Single-line with service ampacity and `AIC`.
- [ ] Panel schedules with load summaries. Ampacity matches the single-line.
- [ ] EV-ready and GFCI / AFCI notes.
- [ ] Every `PANEL-*` tag has a schedule.

### P101 — Plumbing and riser

- [ ] `WSFU` and `DFU` sizing summaries.
- [ ] `WH-*` heat-pump water heater schedule with mixing valve and seismic strap.
- [ ] Riser diagram frame.

### Later MEP sheets

- [ ] Section 4.1 tokens are on the sheet before save.
- [ ] Add sheet-specific patterns to `bpl:audit-rules` in `demo/sheet-audit.lsp` when the sheet introduces a new schedule or tag family. Do not save on the common list alone if the new sheet's titleblock id is not checked.

## 4. Automated audit rules

`demo/sheet-audit.lsp` is read-only. It writes `demo/audit-<dwgname>.txt`.

- Each rule prints `NOTE PASS <id>` or `NOTE FAIL <id>`.
- `NOTE-FAILS` is the fail count. `QA-RESULT PASS` or `QA-RESULT FAIL` closes the note block.
- `bpl:audit-before-save` runs that audit and calls `_.QSAVE` only when `QA-RESULT PASS`. A fail quits the console with `_N` so the script's `_Y` cannot save the sheet.
- Standalone check (no save): load `demo/sheet-audit.scr` through `accoreconsole.exe`. That script does not set `*bpl-audit-no-autorun*`.
- Build scripts set `*bpl-audit-no-autorun*` to T, load this file, then call `bpl:audit-before-save`, so the audit does not run twice.

Patterns are AutoLISP `wcmatch` patterns. A comma that is not escaped is OR. A comma that is part of the text is escaped with a backtick inside the pattern.

Forbidden patterns fail when any text entity matches. Required patterns fail when no text entity matches. Tag and ampacity rules compare marks across entities. They still print `NOTE FAIL` and block `QSAVE` through the same gate.

### 4.1 Every MEP sheet

| id | Pattern | Gate |
| --- | --- | --- |
| CODE-YEAR | `*2025*CMC*,*2025*CEC*,*2025*CPC*` | Required |
| TITLE-24 | `*TITLE 24*` | Required |
| CLIMATE-ZONE | `*CZ-7*,*CZ-10*` | Required |
| JURISDICTION | `*SAN DIEGO*` | Required |
| FIRM | `*BUILDPLUMBLEVEL*` | Required |
| SEAL | `*PE-SEAL-PLACEHOLDER*` | Required |
| QA-BADGE | `*READY FOR PE STAMP*` | Required |
| TBD-FORBIDDEN | `*TBD*` | Forbidden |

`CLIMATE-ZONE` passes when the sheet carries the zone that applies. A sheet with neither token fails. `TBD` in an MCA, MOCP, AIC, or load cell fails `TBD-FORBIDDEN`.

### 4.2 M101 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*M101*` |
| HVAC-SCHED | `*HVAC EQUIPMENT SCHEDULE*` |
| SEER2 | `*SEER2*` |
| HSPF2 | `*HSPF2*` |
| MCA | `*MCA*` |
| MOCP | `*MOCP*` |
| ASHRAE-622 | `*ASHRAE 62.2*` |
| CONDENSATE | `*CONDENSATE*` |
| TITLE24-MEASURES | `*MANDATORY MEASURES*` |

`TAG-SCHEDULE`: each text matching `HP-*` or `EF-*` must have a schedule row with that exact mark. A miss prints `NOTE FAIL TAG-SCHEDULE`.

`MCA-MOCP`: each equipment row's MCA and MOCP cells contain a number. Blank fails `NOTE FAIL MCA-MOCP`.

### 4.3 E101 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*E101*` |
| SINGLE-LINE | `*SINGLE-LINE*` |
| AIC | `*AIC*` |
| PANEL-SCHED | `*PANEL SCHEDULE*` |
| LOAD-SUMMARY | `*LOAD SUMMARY*` |
| EV-READY | `*EV-READY*` |
| GFCI-AFCI | `*GFCI*AFCI*` |

`TAG-SCHEDULE`: each `PANEL-*` tag must have a panel schedule with that mark.

`AMPACITY-MATCH`: the ampacity number on the panel schedule equals the ampacity number for that panel on the single-line diagram. A mismatch prints `NOTE FAIL AMPACITY-MATCH`.

`AIC` with no numeric rating, or `TBD`, prints `NOTE FAIL AIC`.

### 4.4 P101 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*P101*` |
| WSFU | `*WSFU*` |
| DFU | `*DFU*` |
| HPWH | `*HPWH*` |
| MIXING-VALVE | `*MIXING VALVE*` |
| SEISMIC-STRAP | `*SEISMIC STRAP*` |
| RISER | `*RISER DIAGRAM*` |

`TAG-SCHEDULE`: each `WH-*` tag must have an HPWH schedule row with that mark.
