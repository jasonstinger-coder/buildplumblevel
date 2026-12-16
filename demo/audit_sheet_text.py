"""Bounding-box audit for demo sheet AutoLISP.

Parses TEXT / MC text, leaders, and linework from the generators and from
magic_demo.lsp. Flags text pairs closer than 0.12 in, text that crosses a
border, bubble, schedule grid, or titleblock line, and text outside the
ARCH D inner margin (0.55 to 35.45 by 0.55 to 23.45).
"""
from __future__ import annotations

import re
import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GEN = ROOT / "demo" / "generated"
# Arial Bold, TEXT width factor 0.85, caps-heavy sheet labels.
ADVANCE = 0.85 * 0.72
GAP = 0.12
INNER = (0.55, 0.55, 35.45, 23.45)

STRING_RE = re.compile(r'"((?:\\.|[^"\\])*)"')


def unescape(raw: str) -> str:
    return raw.replace('\\"', '"').replace("\\\\", "\\")


@dataclass
class Text:
    sheet: str
    label: str
    x: float
    y: float
    h: float
    w: float
    justify: str

    @property
    def box(self) -> tuple[float, float, float, float]:
        if self.justify == "mc":
            return (self.x - self.w / 2, self.y - self.h / 2, self.x + self.w / 2, self.y + self.h / 2)
        return (self.x, self.y, self.x + self.w, self.y + self.h)


@dataclass
class Seg:
    sheet: str
    kind: str
    x1: float
    y1: float
    x2: float
    y2: float


def strings_in(expr: str) -> list[str]:
    return [unescape(m.group(1)) for m in STRING_RE.finditer(expr)]


def nums_before_string(expr: str) -> list[float]:
    head = expr.split('"', 1)[0]
    return [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", head)]


def width_of(text: str, height: float) -> float:
    return max(len(text), 1) * height * ADVANCE


def expand_lines(h: float, x: float, y: float, lines: list[str]) -> list[tuple[float, float, float, str]]:
    out = []
    for line in lines:
        out.append((h, x, y, line))
        y -= h + 0.16
    return out


def rect_edges(x1, y1, x2, y2, kind) -> list[tuple]:
    return [
        (x1, y1, x2, y1, kind),
        (x2, y1, x2, y2, kind),
        (x2, y2, x1, y2, kind),
        (x1, y2, x1, y1, kind),
    ]


def parse_calls(sheet: str, body: str, texts: list[Text], segs: list[Seg]) -> None:
    body = re.sub(r";.*", "", body)
    layer = "0"
    pattern = re.compile(
        r'\(setvar\s+"CLAYER"\s+"([^"]+)"\)'
        r"|\((?:bpl|magic):([a-z0-9-]+)\b"
    )
    # Walk each top-level-ish call by scanning from each match to its close paren.
    idx = 0
    while True:
        hit = pattern.search(body, idx)
        if not hit:
            break
        if hit.group(1):
            layer = hit.group(1)
            idx = hit.end()
            continue
        start = hit.start()
        depth = 0
        end = start
        for i, ch in enumerate(body[start:], start):
            if ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth == 0:
                    end = i + 1
                    break
        call = body[start:end]
        idx = end
        fn = hit.group(2)
        if fn in {"t", "text"}:
            vals = nums_before_string(call)
            strs = strings_in(call)
            if len(vals) >= 3 and strs:
                h, x, y = vals[0], vals[1], vals[2]
                texts.append(Text(sheet, strs[0], x, y, h, width_of(strs[0], h), "left"))
        elif fn in {"tc", "text-mc"}:
            vals = nums_before_string(call)
            strs = strings_in(call)
            if len(vals) >= 3 and strs:
                h, x, y = vals[0], vals[1], vals[2]
                texts.append(Text(sheet, strs[0], x, y, h, width_of(strs[0], h), "mc"))
        elif fn == "lines":
            vals = nums_before_string(call)
            strs = strings_in(call)
            if len(vals) >= 3 and strs:
                for h, x, y, line in expand_lines(vals[0], vals[1], vals[2], strs):
                    texts.append(Text(sheet, line, x, y, h, width_of(line, h), "left"))
        elif fn in {"line"}:
            vals = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", call)]
            if len(vals) >= 4:
                kind = (
                    "border" if layer.startswith("G-BORD") or layer in {"G-TTLB", "G-QA"}
                    else "grid" if layer in {"S-GRID", "C-PROP", "C-GRADE"}
                    else "geom"
                )
                segs.append(Seg(sheet, kind, vals[0], vals[1], vals[2], vals[3]))
        elif fn == "rect":
            vals = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", call)]
            if len(vals) >= 4:
                kind = (
                    "border" if layer.startswith("G-BORD") or layer in {"G-QA", "G-TTLB"}
                    else "grid" if layer in {"S-GRID", "C-PROP", "C-GRADE"}
                    else "geom"
                )
                for edge in rect_edges(*vals[:4], kind):
                    segs.append(Seg(sheet, edge[4], *edge[:4]))
        elif fn == "bubble":
            vals = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", call)]
            strs = strings_in(call)
            if len(vals) >= 2 and strs:
                x, y = vals[0], vals[1]
                r = 0.34
                # Circle approximated as a square frame the label must stay inside, plus the rim as border.
                for edge in rect_edges(x - r, y - r, x + r, y + r, "bubble"):
                    segs.append(Seg(sheet, edge[4], *edge[:4]))
                texts.append(Text(sheet, strs[0], x, y, 0.18, width_of(strs[0], 0.18), "mc"))


def function_body(source: str, name: str) -> str:
    match = re.search(rf"\(defun\s+{re.escape(name)}\b", source)
    if not match:
        return ""
    start = match.start()
    depth = 0
    for i, ch in enumerate(source[start:], start):
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
            if depth == 0:
                return source[start : i + 1]
    return source[start:]


def add_shared_titleblock(sheet: str, sheet_no: str, title: str, project: str, disc: str, texts, segs):
    shared = (GEN / "bpl-sheet.lsp").read_text(encoding="utf-8")
    frame = function_body(shared, "bpl:frame")
    title_fn = function_body(shared, "bpl:title")
    title_fn = (
        title_fn.replace("sheet", f'"{sheet_no}"', 1)
        if False
        else title_fn
    )
    # Substitute the four title arguments inside the known call sites by rewriting symbols.
    title_fn = re.sub(r"\(bpl:t 0\.22 30\.60 21\.45 sheet\)", f'(bpl:t 0.22 30.60 21.45 "{sheet_no}")', title_fn)
    title_fn = re.sub(
        r"\(bpl:lines 0\.09 30\.60 21\.10 \(list title project disc\)\)",
        f'(bpl:lines 0.09 30.60 21.10 (list "{title}" "{project}" "{disc}"))',
        title_fn,
    )
    title_fn = re.sub(r'\(bpl:t 0\.08 30\.60 17\.85 sheet\)', f'(bpl:t 0.08 30.60 17.85 "{sheet_no}")', title_fn)
    parse_calls(sheet, frame + "\n" + title_fn, texts, segs)


def gap_between(a: Text, b: Text) -> float:
    ax1, ay1, ax2, ay2 = a.box
    bx1, by1, bx2, by2 = b.box
    dx = max(0.0, bx1 - ax2, ax1 - bx2)
    dy = max(0.0, by1 - ay2, ay1 - by2)
    if dx == 0 and dy == 0:
        return 0.0
    return (dx * dx + dy * dy) ** 0.5


def _cross(ax, ay, bx, by, cx, cy) -> float:
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)


def _segments_cross(ax, ay, bx, by, cx, cy, dx, dy) -> bool:
    o1 = _cross(ax, ay, bx, by, cx, cy)
    o2 = _cross(ax, ay, bx, by, dx, dy)
    o3 = _cross(cx, cy, dx, dy, ax, ay)
    o4 = _cross(cx, cy, dx, dy, bx, by)
    return o1 * o2 < 0 and o3 * o4 < 0


def crosses(text: Text, seg: Seg) -> bool:
    x1, y1, x2, y2 = text.box
    pad = 0.02
    x1 -= pad
    y1 -= pad
    x2 += pad
    y2 += pad
    sx1, sy1, sx2, sy2 = seg.x1, seg.y1, seg.x2, seg.y2
    if x1 <= sx1 <= x2 and y1 <= sy1 <= y2:
        return True
    if x1 <= sx2 <= x2 and y1 <= sy2 <= y2:
        return True
    edges = (
        (x1, y1, x2, y1),
        (x2, y1, x2, y2),
        (x2, y2, x1, y2),
        (x1, y2, x1, y1),
    )
    return any(_segments_cross(sx1, sy1, sx2, sy2, *edge) for edge in edges)


def audit_sheet(sheet: str, texts: list[Text], segs: list[Seg]) -> list[str]:
    findings = []
    mine = [t for t in texts if t.sheet == sheet]
    bars = [s for s in segs if s.sheet == sheet and s.kind in {"border", "bubble", "grid"}]
    for i, a in enumerate(mine):
        x1, y1, x2, y2 = a.box
        if x1 < INNER[0] or y1 < INNER[1] or x2 > INNER[2] or y2 > INNER[3]:
            findings.append(
                f"MARGIN {sheet} '{a.label}' box=({x1:.2f},{y1:.2f})-({x2:.2f},{y2:.2f})"
            )
        for b in mine[i + 1 :]:
            dist = gap_between(a, b)
            if dist < GAP:
                findings.append(
                    f"TEXT {sheet} {dist:.3f}in '{a.label}' @ ({a.x:.2f},{a.y:.2f}) <> '{b.label}' @ ({b.x:.2f},{b.y:.2f})"
                )
        for seg in bars:
            if crosses(a, seg):
                findings.append(
                    f"LINE {sheet} '{a.label}' crosses {seg.kind} ({seg.x1:.2f},{seg.y1:.2f})-({seg.x2:.2f},{seg.y2:.2f})"
                )
    return findings


def generated_sheets() -> list[str]:
    findings = []
    texts: list[Text] = []
    segs: list[Seg] = []
    jobs = {
        "arch_adu_demo.lsp": [
            ("A01", "bpl:draw-a01", "A0.1", "COVER / ZONING / WUI", "RS-1-7 GARAGE + 450 SF JADU", "VHFHSZ EDGE"),
            ("A10", "bpl:draw-a10", "A1.0", "SITE AND ROOF PLAN", "RS-1-7 GARAGE + 450 SF JADU", "4 FT SETBACKS"),
            ("A20", "bpl:draw-a20", "A2.0", "FLOOR PLAN / EGRESS", "RS-1-7 GARAGE + 450 SF JADU", "CRC R308.4"),
        ],
        "mep_t24_demo.lsp": [
            ("M101", "bpl:draw-m101", "M101", "HEAT PUMP AND VENTILATION", "ALL-ELECTRIC ADU", "CZ-7 COASTAL"),
            ("E101", "bpl:draw-e101", "E101", "SINGLE-LINE AND PANEL", "ALL-ELECTRIC ADU", "10k AIC"),
            ("P101", "bpl:draw-p101", "P101", "WATER HEATER AND FIXTURES", "ALL-ELECTRIC ADU", "CALGREEN"),
        ],
        "civil_bmp_demo.lsp": [
            ("C101", "bpl:draw-c101", "C101", "BENCHMARK AND EARTHWORK", "DSD STEEP-SLOPE INFILL", "NAVD88 / ZONE X"),
            ("C102", "bpl:draw-c102", "C102", "GRADING AND DRAINAGE", "DSD STEEP-SLOPE INFILL", "2 PERCENT SWALE"),
            ("C103", "bpl:draw-c103", "C103", "DS-560 BIORETENTION", "DSD STEEP-SLOPE INFILL", "3,200 SQ FT"),
        ],
    }
    for file_name, sheets in jobs.items():
        source = (GEN / file_name).read_text(encoding="utf-8")
        for sheet, fn, num, title, project, disc in sheets:
            add_shared_titleblock(sheet, num, title, project, disc, texts, segs)
            parse_calls(sheet, function_body(source, fn), texts, segs)
            findings.extend(audit_sheet(sheet, texts, segs))
    return findings


def magic_sheets() -> list[str]:
    source = (ROOT / "demo" / "magic_demo.lsp").read_text(encoding="utf-8")
    texts: list[Text] = []
    segs: list[Seg] = []
    body = "\n".join(
        function_body(source, name)
        for name in ("magic:frame", "magic:titleblock", "magic:plan", "magic:basis", "magic:place-hdu")
    )
    parse_calls("MAGIC", body, texts, segs)
    return audit_sheet("MAGIC", texts, segs)


def main() -> int:
    findings = generated_sheets() + magic_sheets()
    print(f"FINDINGS {len(findings)}")
    for line in findings:
        print(line)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
