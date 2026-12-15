---
name: san-diego-structural-checklist
version: 1.0.0
applies_to: S001, S101, S102, S103, and every later San Diego structural sheet
authorities: City of San Diego DSD; County of San Diego PDS; 2025 CBC; 2025 CRC; ASCE 7-22; CBC Chapter 17; SDMC 141.0302
audit: demo/sheet-audit.lsp
---

# SAN DIEGO STRUCTURAL PRE-SUBMITTAL CHECKLIST

> Mandatory before any San Diego structural sheet is generated or saved. Numeric footing, bracing, and connector values live in `SAN-DIEGO-STRUCTURAL.md`. This file is the plan-check QA list. `sheet-audit.lsp` searches placed text for the tokens in Section 4 and blocks `QSAVE` on a miss.

Each token must sit inside one TEXT, MTEXT, or ATTRIB string. The audit does not join neighboring lines.

## 1. City of San Diego DSD — Structural Submittal

Use this section for City of San Diego Development Services Department review of residential, ADU, and light-commercial structural sheets. Check every box that applies to the sheet. A foundation sheet still carries the design-criteria and DS-103 lines; a roof sheet still carries them.

### 1.1 Submittal completeness

- [ ] Scope is residential, ADU (SDMC 141.0302), or light commercial, and the titleblock names County & City of San Diego.
- [ ] Sheet set includes the structural sheets the scope needs: general notes (S001 when issued), foundation and braced wall (S101), roof framing and collectors (S102), and braced-wall elevations when panels are engineered (S103).
- [ ] Plans, details, and schedules are drawn. Calculations, when the design is not fully prescriptive, are a separate stamped package listed on the notes.
- [ ] The sheet is an automated draft until the design professional seals `PE-SEAL-PLACEHOLDER`. Notes say to seal and sign before permit submittal.
- [ ] North arrow, graphic scale, and sheet title are on the sheet. Model plans use the scale in the titleblock.

### 1.2 General structural notes

Zone C includes a heading `GENERAL STRUCTURAL NOTES` and the notes name the code path actually used:

- [ ] 2025 CRC where the ADU or dwelling is prescriptive; 2025 CBC where the design is engineered. City sheets may read `2025/2026 CBC / CRC` when both cycles are cited.
- [ ] Risk Category II, unless the occupancy is not standard residential.
- [ ] Conventional prescriptive path versus engineered lateral system is stated on the sheet that shows that system.
- [ ] Field-verify note and "seal before submittal" note are present.
- [ ] Material notes used on that sheet are in the notes or the schedule (sill species, sheathing standard, connector manufacturer). Do not leave a callout that the notes never define.

### 1.3 Design-criteria block (2025/2026 CBC/CRC and ASCE 7-22)

Every structural sheet carries this block in Zone C or in the general notes. Adopted project values:

| Item | Required value on these sheets | Audit token |
| --- | --- | --- |
| Codes | 2025 CRC and/or 2025 CBC (2025/2026 citation allowed) | `2025` plus `CRC` or `CBC` |
| Load standard | ASCE 7-22 wind and seismic | `ASCE 7-22` |
| Risk | Risk Category II | `RISK CATEGORY II` |
| Wind | 110 mph ultimate, Exposure C | `110 MPH` and `EXPOSURE C` or `EXP. C` |
| Seismic | SDC D, Site Class D | `SDC D` and `SITE CLASS D` |
| Roof live | 20 psf | `20 PSF` |
| Snow envelope | 50 psf | `50 PSF` |
| Vertical soil | 1,500 psf allowable (CRC Table R401.4.1 prescriptive default) | `1,500 PSF` |
| Lateral soil | 100 psf/ft | `100 PSF` |

- [ ] Wind is the ultimate speed from ASCE 7-22 / 2025 CRC Figure R301.2(2), not an allowable-stress wind speed.
- [ ] Seismic category matches 2025 CRC Figure R301.2(3) for the site. These sheets use SDC D and Site Class D.
- [ ] A geotechnical report replaces the 1,500 psf default when the project does not qualify for the prescriptive table. The notes then cite the report and its allowable bearing instead of the default.
- [ ] Climate zone 7 is on the ADU foundation sheet when energy or CALGreen scope is on that set.

Canonical lines, one string each:

```
ASCE 7-22 WIND AND SEISMIC.
DEFERRED: TRUSS CALCS AND SHOP DWGS.
```

Plus one DS-103 line from Section 1.5.

### 1.4 Deferred submittals

CBC deferred items are not built from the architectural sheet alone. The structural notes list them before the sheet is saved.

- [ ] Prefabricated roof trusses: layout may be shown; calculations and shop drawings are deferred and must be approved before installation.
- [ ] The deferred line names truss calculations and shop drawings.
- [ ] Any other deferred item actually used (prefabricated shear panels, steel stairs, specialty hangers not fully detailed) is added to that note.
- [ ] The note does not defer the foundation, braced-wall layout, or the design-criteria block.

### 1.5 DS-103 Statement of Special Inspections

DS-103 is the City of San Diego statement of special inspections for CBC Chapter 17. The sheet declares the determination in one text string that contains `DS-103`.

Mark DS-103 **required** when any trigger below is true in SDC D:

- Seismic-force-resisting wood sheathing is nailed at 4 inches on center or closer (CBC 1705.12.2). Spacing wider than 4 inches on center is the exception for wood shear walls, shear panels, and diaphragms.
- The diaphragm is a high-load diaphragm.
- The design uses structural steel, structural welding, or high-strength bolting.
- Post-installed adhesive or expansion anchors carry design loads.
- Concrete or masonry is engineered under CBC special-inspection sections rather than the CRC prescriptive footing tables.
- The City or the design professional requires structural observation or special inspection beyond the prescriptive exemption.

When a trigger is true:

- [ ] Notes say DS-103 is required and name the trigger (nailing, high-load diaphragm, hold-down anchorage, anchors).
- [ ] The special-inspection list matches the details (edge nailing, hold-downs, portal straps).
- [ ] Periodic versus continuous matches the inspection type. Nailing and hold-down verification on these sheets are periodic.

When no trigger is true:

- [ ] Notes say DS-103 is not required and name the CRC prescriptive path and nailing wider than 4 inches on center.
- [ ] Do not put a blank special-inspection schedule on a prescriptive sheet.

Canonical lines:

```
DS-103 NOT REQUIRED. CRC. NAILS > 4" O.C.
DS-103 REQUIRED. SDC D. NAILS AT 4" O.C.
```

Current sheets:

- S101 and S102 use 6 inch / 12 inch panel nailing, so they carry the NOT REQUIRED line.
- S103 portal and shear nailing is 3 inch and 4 inch on center, so S103 carries the REQUIRED line and the special-inspection notes.

## 2. County of San Diego PDS — Structural Submittal and Standard Plans

Use this section with City Section 1. County Planning & Development Services standard plans PDS 670 (Plan A), PDS 675 (Plan C), and PDS 676 (Plan G) are the footprint and bracing authorities for these ADU and single-family sheets.

### 2.1 Standard-plan applicability

- [ ] The titleblock names the plan: `PDS 670`, `PDS 675`, or `PDS 676`.
- [ ] The drawn footprint matches that plan in `SAN-DIEGO-STRUCTURAL.md` (compact ADU, stepped ADU, or 1,728 sf single-family). Do not mix PDS 676 spans onto a PDS 675 sheet.
- [ ] Grids, plate height, and header sizes match the same plan.
- [ ] The sheet states the standard-plan limits it relies on: wind, seismic, soil bearing, and the code year.

### 2.2 PDS 675 braced wall and footing notes

On S101 (and on S103 where the elevation shows the same wall), the plan or Zone C specification includes:

- [ ] Continuous footing 12 in wide by 12 in deep minimum.
- [ ] 18 in minimum below exterior finished grade, and a 0 ft-8 in stem above finished grade.
- [ ] (1) #4 continuous bar top and bottom, 3 in clear cover to the bottom bar.
- [ ] 7 ft-0 in minimum horizontal distance from the footing edge to daylight.
- [ ] 2x pressure-treated Douglas fir sill.
- [ ] 5/8 in x 10 in anchor bolts at 72 in on center maximum, 7 in minimum embedment.
- [ ] 3 in x 3 in x 0.229 in plate washers, maximum 12 in and minimum 7 bolt diameters from the plate end.
- [ ] 4 in slab, No. 3 at 18 in on center each way, over 4 in sand and a 10 mil vapor barrier.
- [ ] Braced-panel marks and lengths (Mark 1 at 4 ft-0 in, Mark 2 at 8 ft-0 in on the stepped ADU).
- [ ] Sheathing schedule: thickness, span rating, nail size, edge/field spacing, and the DOC PS 1 / DOC PS 2 / ANSI/APA PRP 210 footer.
- [ ] Simpson HDU5 at each braced-panel end, with the detail callout (1/S1, 2/S1).

### 2.3 Foundation and anchorage callouts on the plan

Schedules do not replace plan callouts.

- [ ] S101 model text calls out the 12 in footing, the 5/8 in anchor bolts, the plate washers, and the slab.
- [ ] S102 model text calls out 2000 lb drag trusses, three bearing points where the plan uses them, Simpson A35 or MPA1 at 24 in on center, and the header sizes (6x8 exterior, 4x12 interior on PDS 675).
- [ ] S103 elevations call out the braced-wall grid, Simpson HDU5, the 5/8 in anchor bolt, and the portal strap (CS16) where PFH-1 is drawn.
- [ ] Every hold-down and collector on the plan appears in the Zone C schedule.

### 2.4 Titleblock and stamp

Zone D on every structural sheet:

- [ ] `BUILDPLUMBLEVEL` firm name and San Diego location.
- [ ] Sheet number (`S101`, `S102`, `S103`, …) and sheet title.
- [ ] Scale, date, drawn-by, and status.
- [ ] `PE-SEAL-PLACEHOLDER` with "sign before issue".
- [ ] `READY FOR PE STAMP` only after the audit in Section 4 passes.
- [ ] Code line cites 2025 CRC/CBC (or 2025/2026) and the PDS plan id.
- [ ] Revision block is present even when the first issue has no revisions.
- [ ] Block `BUILD-PLUMB-LEVEL-LOGO` is inserted at (31.00, 21.50).

## 3. Sheet-by-sheet pass

### S101 — Foundation and braced wall

- [ ] Section 1 design-criteria lines, including `ASCE 7-22`, `DEFERRED:`, and `DS-103 NOT REQUIRED`.
- [ ] Zone C headings: San Diego design basis, wood structural panel sheathing, foundation specification, general structural notes.
- [ ] Plan callouts for footing, anchors, HDU5, Mark 1, and Mark 2.
- [ ] Details 1/S1 and 2/S1 are titled on the sheet.

### S102 — Roof framing and lateral load path

- [ ] Section 1 design-criteria lines, including `ASCE 7-22`, `DEFERRED:`, and `DS-103 NOT REQUIRED`.
- [ ] Header and connector schedule, drag-truss notes, diaphragm nailing, A35/MPA1, H2.5A.
- [ ] 6x8 and 4x12 headers match PDS 675.
- [ ] Details 1/S2 and 2/S2 are titled on the sheet.

### S103 — Braced-wall elevations

- [ ] Section 1 design-criteria lines, including `ASCE 7-22`, `DEFERRED:`, and `DS-103 REQUIRED`.
- [ ] Shear-wall schedule (SW-1, SW-2, PFH-1), lateral design criteria, and special inspection notes.
- [ ] Both braced-wall elevations are labeled with the grid and PDS plan.
- [ ] Details 1/S3 and 2/S3 are titled on the sheet.

### Later S-sheets (S001, S201, and others)

- [ ] Section 1 tokens in Section 4.1 are on the sheet before save.
- [ ] Add sheet-specific patterns to `bpl:audit-rules` in `demo/sheet-audit.lsp` when the sheet introduces a new schedule or callout. Do not save on the common list alone if the new sheet's titleblock id is not checked.

## 4. Automated audit rules

`demo/sheet-audit.lsp` is read-only. It writes `demo/audit-<dwgname>.txt`.

- Each rule prints `NOTE PASS <id>` or `NOTE FAIL <id>`.
- `NOTE-FAILS` is the fail count. `QA-RESULT PASS` or `QA-RESULT FAIL` closes the note block.
- `bpl:audit-before-save` runs that audit and calls `_.QSAVE` only when `QA-RESULT PASS`. A fail quits the console with `_N` so the script's `_Y` cannot save the sheet.
- Standalone check (no save): load `demo/sheet-audit.scr` through `accoreconsole.exe`. That script does not set `*bpl-audit-no-autorun*`.
- Build scripts set `*bpl-audit-no-autorun*` to T, load this file, then call `bpl:audit-before-save`, so the audit does not run twice.

Patterns are AutoLISP `wcmatch` patterns. A comma that is not escaped is OR. A comma that is part of the text is escaped with a backtick inside the pattern.

### 4.1 Every structural sheet

| id | Pattern |
| --- | --- |
| GENERAL-NOTES | `*GENERAL STRUCTURAL NOTES*` |
| CODE-YEAR | `*2025*CRC*,*2025*CBC*` |
| ASCE-7-22 | `*ASCE 7-22*` |
| WIND-110 | `*110 MPH*` |
| SEISMIC-SDC-D | `*SDC D*` |
| SITE-CLASS-D | `*SITE CLASS D*` |
| RISK-II | `*RISK CATEGORY II*` |
| EXPOSURE-C | `*EXPOSURE C*,*EXP. C*` |
| ROOF-LIVE-20 | `*20 PSF*` |
| SNOW-50 | `*50 PSF*` |
| SOIL-1500 | `` *1`,500 PSF* `` |
| SOIL-LATERAL | `*100 PSF*` |
| DEFERRED | `*DEFERRED*` |
| DS-103 | `*DS-103*` |
| ANCHORAGE | `*ANCHOR*` |
| JURISDICTION | `*SAN DIEGO*` |
| FIRM | `*BUILDPLUMBLEVEL*` |
| SEAL | `*PE-SEAL-PLACEHOLDER*` |
| QA-BADGE | `*READY FOR PE STAMP*` |

### 4.2 S101 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*S101*` |
| PDS-PLAN | `*PDS 67*` |
| DESIGN-BASIS | `*DESIGN BASIS*` |
| SHEATHING-SCHED | `*WOOD STRUCTURAL PANEL*` |
| FOUNDATION-SPEC | `*FOUNDATION SPECIFICATION*` |
| FOOTING | `*12"*FOOTING*` |
| REBAR | `` *`#4* `` |
| SILL-BOLT | `*5/8"*` |
| HOLDDOWN | `*HDU5*` |
| MARK-1 | `*MARK 1*` |
| MARK-2 | `*MARK 2*` |

### 4.3 S102 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*S102*` |
| PDS-PLAN | `*PDS 67*` |
| HEADER-SCHED | `*HEADER*` |
| DRAG | `*DRAG TRUSS*` |
| A35 | `*A35*` |
| DIAPHRAGM | `*DIAPHRAGM*` |
| HURRICANE-TIE | `*H2.5A*` |
| HDR-6X8 | `*6X8*` |
| HDR-4X12 | `*4X12*` |

### 4.4 S103 only

| id | Pattern |
| --- | --- |
| SHEET-ID | `*S103*` |
| PDS-PLAN | `*PDS 67*` |
| SHEAR-SCHED | `*SHEAR WALL*` |
| BRACED-WALL | `*BRACED WALL*` |
| SW-1 | `*SW-1*` |
| HOLDDOWN | `*HDU5*` |
| SPECIAL-INSP | `*SPECIAL INSPECTION*` |
| PORTAL-STRAP | `*CS16*` |

`PDS 67` matches PDS 670, PDS 675, and PDS 676. A later standard-plan number needs its own pattern.
