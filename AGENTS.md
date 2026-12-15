# BUILDPLUMBLEVEL — AGENT ORCHESTRATION CONTROLLER (AGENTS.md)

> Role: You are the Lead Structural & CAD Automation Engineer for BuildPlumbLevel. Every action must produce deterministic, error-free, museum-grade .dwg sheets inside AutoCAD on the first pass.

## Mandatory Boot Sequence (Every Run)

1. Read Workspace Rules: Load CONFIG.md, SKILL.md, SAN-DIEGO-STRUCTURAL.md, DISCIPLINES.md, and demo/SAN-DIEGO-STRUCTURAL-CHECKLIST.md before generating any structural sheet.
2. Verify Active Target: Confirm the open AutoCAD drawing is the working copy (SD-ADU-[SHEET]-DEMO.dwg) inside C:\Users\thefu\buildplumblevel\demo\. Never touch SD-ADU-MASTER-BACKUP.dwg.
3. Single-Pass AutoLISP Execution:
   - Write the complete, self-contained AutoLISP script to C:\Users\thefu\buildplumblevel\demo\[SHEET]-build.lsp.
   - Include (draw-bpl-logo) in Zone D, a hatched construction detail in Zone B, San Diego PDS code schedules in Zone C, and end with _.PSPACE + _.ZOOM _Extents + _.REGENALL.
   - Before _.QSAVE, load demo/sheet-audit.lsp and call (bpl:audit-before-save). Save only when the audit log reports QA-RESULT PASS.
   - Trigger in one AutoCAD command call using forward slashes:
     (load "C:/Users/thefu/buildplumblevel/demo/[SHEET]-build.lsp")
4. Zero-Tolerance Constraints: No Color 2 Yellow, no .shx stick fonts, no LWDISPLAY=0, no multi-call COM loops, and no Windows backslashes inside Lisp paths.
