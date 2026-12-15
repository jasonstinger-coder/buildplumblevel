---
name: sd-structural-museum-cad-engine
version: 3.3.0-SAN-DIEGO-DISCIPLINES
jurisdiction: County & City of San Diego, CA (2025 CRC/CBC & SDMC 141.0302)
target_platform: AutoCAD 2024-2027 (Single-Pass AutoLISP Execution)
output_format: ARCH D (36.0" x 24.0") Exhibition-Grade Permit Sheet
---

# BUILDPLUMBLEVEL — MUSEUM-GRADE CAD EXECUTION ENGINE (SKILL.md)

> Design Philosophy: Every generated sheet must combine licensed California structural rigor (PDS 670/675/676) with exhibition-grade graphic clarity — crisp Swiss grid alignment, 5-tier lineweight hierarchy, hatched Zone B construction details, BuildPlumbLevel branding, and an instant full-screen ZOOM Extents reveal.

> Pre-submittal QA: Before generating or saving any San Diego sheet, satisfy the discipline checklist in Section 9. The gate blocks `_.QSAVE` until `sheet-audit.lsp` reports `QA-RESULT PASS`.

## 1. Visual Composition & ARCH D (36" x 24") Gallery Grid

- ZONE A (Primary Structural Plan): X: 1.00" to 21.50" | Y: 5.50" to 23.00" | Scale: 3/16"=1'-0" (ADU) or 1/8"=1'-0" (SFR). Centered footprint, Structural Grids (A-D / 1-3), Braced Wall Triangles (4'-0" / 6'-0" / 8'-0"), North Arrow, Graphic Scale Bar.
- ZONE B (Hero Construction Detail — Hatched): X: 1.00" to 21.50" | Y: 1.00" to 5.20".
- ZONE C (Schedules & SD Code Notes): X: 22.00" to 30.50" | Y: 1.00" to 23.00". Wood Panel Sheathing Schedule, SD Design Basis Table, QA Seal Badge.
- ZONE D (BuildPlumbLevel Titleblock): X: 31.00" to 35.50" | Y: 1.00" to 23.50". Vector Logo Emblem, Sheet ID, Stamp Box.

## 2. Five-Tier Optical Lineweight & Color Matrix ("Gallery Mode")

- Tier 1 (Heavy Cut): Perimeter Footings, Shear Walls, Hold-Downs -> ACI Color 1 (Crimson Red), Lineweight 0.80 mm, PLINE Width 3.0" + ANSI31 Hatch.
- Tier 2 (Primary System): Roof Joists, Drag Trusses (2000#), Headers (6x8/6x12) -> ACI Color 30 (Signal Orange), Lineweight 0.50 mm, PLINE Width 1.5".
- Tier 3 (Architectural Base): Existing Walls (A-WALL-*) Screened Ghost Layer -> ACI Color 250 (Deep Charcoal), Lineweight 0.40 mm, SOLID Wall Poche (35% Transp.).
- Tier 4 (Precision Annotation): Swiss Dimension Strings, Grid Bubbles, Braced Triangles -> ACI Color 140 (Deep Teal), Lineweight 0.25 mm. Dimension arrows are architectural ticks: DIMSCALE = 1.0, DIMTXT = 0.12, DIMASZ = 0.08, DIMEXE = 0.08, DIMEXO = 0.06, DIMGAP = 0.04, DIMTSZ = 0, arrowhead type architectural tick. After model geometry is drawn, write those values onto every Model Space DIMENSION entity.
- Tier 5 (Sheet Frame & Tables): ARCH D Double Border, Schedule Gridlines, Titleblock -> ACI Color 7 (Crisp Black), Lineweight 0.35 mm, Outer Frame 0.70 mm Double Rule.

## 3. Zone B — Hero Construction Detail Standard (X: 1.00-21.50", Y: 1.00-5.20")

- S101 / S1 (Foundation): Detail 1/S1 Exterior Continuous Footing (12"x12" min., (1) #4 top & bottom, 5/8"x10" AB @ 72" O.C., AR-CONC hatch) + Detail 2/S1 Interior Footing & Simpson HDU5 Hold-Down.
- S102 / S2 (Roof Framing): Detail 1/S2 Eave Shear Transfer (Simpson A35/MPA1 @ 24" O.C.) + Detail 5/S2 Typical Framing at Opening (Header, Jack/Trimmer Studs, King Studs).
- S001 (Structural Cover): 6-Detail Typical Connection Grid (1/S1, 2/S1, 1/S2, 2/S2, 3/S2, 5/S2).

## 4. Single-Pass AutoLISP Execution Protocol (Zero-Crash COM Bridge)

1. Pre-Flight Check: Confirm active file is working copy (C:\Users\thefu\buildplumblevel\demo\SD-ADU-[SHEET]-DEMO.dwg) — never modify SD-ADU-MASTER-BACKUP.dwg.
2. Write Self-Contained .lsp File: Save complete script to C:\Users\thefu\buildplumblevel\demo\[SHEET]-build.lsp and verify it exists on disk before calling AutoCAD.
3. Golden AutoLISP Payload Structure:
   - Before the load, send Escape twice — Chr(27) Chr(27) — so a command the user left active cannot block the script.
   - Set CMDECHO=0, SAVETIME=0, SECURELOAD=0, LWDISPLAY=1, QTEXTMODE=0, PSLTSCALE=1.
   - Define GALLERY-BOLD (Arial Bold TrueType).
   - Draw Model Space structural layers, thick polylines, hatches, grid bubbles, and Swiss dimensions. Set DIMSCALE = 1.0, DIMTXT = 0.12, DIMASZ = 0.08, DIMEXE = 0.08 and push those values onto every Model Space dimension.
   - Switch to Paper Space [SHEET], draw ARCH D double border, insert block BUILD-PLUMB-LEVEL-LOGO, build Zone B hatched structural detail + Zone C San Diego Design Basis & Wood Structural Panel Sheathing tables, create/lock the Zone A MVIEW, and execute:
     (command "_.PSPACE")
     (command "_.REGENALL")
     (command "_.ZOOM" "_Extents")
4. Single-Call Trigger (Forward Slashes Only), only after Chr(27) Chr(27):
   (load "C:/Users/thefu/buildplumblevel/demo/[SHEET]-build.lsp")

## 5. Hard Guardrails (NEVER DO THIS — Zero-Tolerance)

- NEVER use Color 2 (Yellow), Color 5 (Dark Blue), or Color 255 (Pure White) on any layer.
- NEVER leave LWDISPLAY = 0 or use .shx stick fonts.
- NEVER use Windows backslashes (\) inside (load "...") strings — always use forward slashes (/).
- NEVER issue multiple incremental COM calls — write one .lsp file and load it once.
- NEVER launch or automate `acad.exe` for batch builds. Trial sign-in pop-ups, the Start-tab browser, and GUI dialogs must not be part of a build. Always execute the sheet `.lsp` through `accoreconsole.exe` with `/isolate` and `/s`:

      accoreconsole.exe /isolate <userid> <user-data-folder> /i <demo.dwg> /s <script.scr> /l en-US

  The script sets SECURELOAD to 0, loads one forward-slash `.lsp` path, and quits. Do not SendCommand into a running AutoCAD window.

## 6. Open-Ready View (Zero Manual Adjustment)

Every sheet must open ready to view and record. Send Escape twice, Chr(27) Chr(27), before any AutoCAD automation so an active user command cannot block the script.

- Keep model geometry inside a tight bounding box and erase stray objects outside it, so ZOOM Extents cannot collapse the drawing. S101 and S102 plans stay inside (-500, -500) to (1000, 1000). On S103, fit both braced-wall elevations inside the Zone A window and erase anything outside (-10, -12) to (50, 49).
- Page setup is landscape ARCH D, 36" x 24", plot rotation 0, layout plot 1:1, so the white sheet matches the border and nothing hangs onto the gray canvas.
- Create the Zone A viewport explicitly on the sheet layout. Thaw every layer in that viewport with -VPLAYER, Thaw, *, then two Enters. The first Enter accepts Current and the second Enter leaves the command, so nothing is VP-frozen.
- Activate MSPACE in the Zone A viewport and frame the model, then lock DisplayLocked = :vlax-true and return to PSPACE.
  - S101 and S102: ZOOM Center at (206, 210), then 1/64 XP (3/16" = 1'-0"), so the full foundation or roof plan sits centered with margin.
  - S103: ZOOM Window from (-4, -6) to (44, 43) so both "GRID 1 — SOUTH BRACED WALL ELEVATION" and "GRID A — WEST BRACED WALL ELEVATION", including the Simpson HDU5 callouts, sit inside Zone A with margin.
- Before save, force QTEXTMODE = 0, LWDISPLAY = 1, FILEDIA = 1, and CMDDIA = 1. Finish in paper space on the sheet layout with REGENALL and ZOOM Extents. Run the Section 9 audit gate. `_.QSAVE` runs only after `QA-RESULT PASS`. The saved drawing has no unsaved asterisk.

## 7. BUILD-PLUMB-LEVEL-LOGO

Replace the old red plumb-bob header with block `BUILD-PLUMB-LEVEL-LOGO`, inserted at (31.00, 21.50) to fill the titleblock header through (35.50, 23.50).

- Header: crisp off-white fill RGB(247, 244, 238) inside a dark-slate outline. Do not use ACI 255.
- Horizontal bold sans-serif "LEVEL" in sage green RGB(104, 125, 110) is the foot of the L.
- Vertical bold sans-serif "PLUMB" at 270 degrees, reading top to bottom, in terracotta rust RGB(181, 83, 53), text height about 85% of "LEVEL". Its left edge is flush with the left stem of the "L" in "LEVEL". The bottom of "B" sits 0.10" above the top of "LEVEL".
- A thin gray tick dimension and ground hatch sit directly left of "PLUMB", spanning from the top of "P" down to the baseline of "LEVEL".
- The small 90-degree square and "90°" sit in the inner corner, just to the right of "B" and just above "LEVEL".
- Horizontal bold sans-serif "BUILD" in dark slate RGB(38, 50, 56) is vertically centered on the middle of "PLUMB" (the U/M). Its right edge stays left of PLUMB's vertical dimension line, with a thin gray tick dimension directly above "BUILD".
- Thin tick-mark dimension line below "LEVEL".
- Circular datum target with "0.00'" to the right of "LEVEL".

## 8. Dimension Tick Scale

On every sheet, before and after dimensions are drawn, and as overrides on every Model Space DIMENSION entity:

- DIMSCALE = 1.0
- DIMTXT = 0.12
- DIMASZ = 0.08
- DIMEXE = 0.08
- DIMEXO = 0.06
- DIMGAP = 0.04
- DIMTSZ = 0
- Arrowheads are architectural ticks (Arrowhead1Type and Arrowhead2Type = 4), ACI 140.

Write those values onto every Model Space DIMENSION so an existing dimension cannot keep a giant closed arrow or a scaled-up text height. S103 in particular must not keep DIMSCALE 48; its fitted elevations use DIMSCALE 1.0 so the fractional inch labels and ticks stay the same small size as S101 and S102.

## 9. Pre-Submittal QA Gate (Mandatory — All San Diego Sheets)

Read the checklist for the sheet's discipline before drafting. Section 4 of that file is the token list `bpl:audit-rules` must enforce. Hard fails (blank or `TBD` cells, missing egress or `CF1R` notes, WUI without Chapter 7A, unmatched MEP tags, MCA/MOCP/AIC blanks, climate zone, ampacity mismatch, benchmark, FEMA zone, earthwork balance, PDP without `DS-560` BMPs, rainy-season erosion control) print `NOTE FAIL` and block `_.QSAVE`.

| Discipline | Checklist | Sheets |
| --- | --- | --- |
| Structural | `demo/SAN-DIEGO-STRUCTURAL-CHECKLIST.md` | `S001`, `S101`, `S102`, `S103`, later S-sheets |
| Architectural | `demo/SAN-DIEGO-ARCHITECTURAL-CHECKLIST.md` | `A0.1`, `A1.0`, `A2.0`, `A5.0`, later A-sheets |
| MEP | `demo/SAN-DIEGO-MEP-CHECKLIST.md` | `M101`, `E101`, `P101`, later MEP sheets |
| Civil | `demo/SAN-DIEGO-CIVIL-CHECKLIST.md` | `C101`, `C102`, `C103`, later C-sheets |

Do not call `_.QSAVE` directly from a sheet build. After paper space is current, `_.REGENALL` and `_.ZOOM` `_Extents` have run, and `QTEXTMODE` is 0 and `LWDISPLAY` is 1:

```
(setq *bpl-audit-no-autorun* T)
(load "C:/Users/thefu/buildplumblevel/demo/sheet-audit.lsp")
(bpl:audit-before-save)
```

Use forward slashes in the load path. `bpl:audit-before-save` writes `demo/audit-<dwgname>.txt`, then saves only when the log contains `QA-RESULT PASS`. Any `NOTE FAIL` line quits the console without saving, so the script's `_Y` cannot write a failed sheet.

A standalone audit does not save. Run `demo/sheet-audit.scr` through `accoreconsole.exe` with `/isolate` and `/s`. That script loads `sheet-audit.lsp` with `*bpl-audit-no-autorun*` unset.

When a new sheet adds a schedule or callout, add its `wcmatch` patterns to `bpl:audit-rules` in `demo/sheet-audit.lsp` and to Section 4 of that discipline's checklist in the same pass. Tokens must each fit in one TEXT, MTEXT, or ATTRIB string.
