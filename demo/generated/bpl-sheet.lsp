;;; Shared paper-space sheet frame, titleblock, and monochrome ARCH D plot.
;;; Loaded only by the discipline generators in this folder.

(defun bpl:log (s / f)
  (setq f (open "C:/Users/thefu/buildplumblevel/demo/generated/build.log" "a"))
  (if f (progn (write-line s f) (close f)))
  (princ (strcat "\n" s))
)

(defun bpl:ensure-style (/ e d)
  (if (setq e (tblobjname "STYLE" "GALLERY-BOLD"))
    (progn
      (setq d (entget e))
      (if (assoc 3 d) (setq d (subst '(3 . "arialbd.ttf") (assoc 3 d) d)))
      (if (assoc 40 d) (setq d (subst '(40 . 0.0) (assoc 40 d) d)))
      (if (assoc 41 d) (setq d (subst '(41 . 0.85) (assoc 41 d) d)))
      (entmod d)
    )
    (entmake
      (list
        '(0 . "STYLE") '(100 . "AcDbSymbolTableRecord") '(100 . "AcDbTextStyleTableRecord")
        '(2 . "GALLERY-BOLD") '(70 . 0) '(40 . 0.0) '(41 . 0.85) '(50 . 0.0) '(71 . 0)
        '(42 . 0.2) '(3 . "arialbd.ttf") '(4 . "")
      )
    )
  )
  (setvar "TEXTSTYLE" "GALLERY-BOLD")
)

(defun bpl:layers ()
  (command-s "_.-LAYER"
    "_M" "G-BORD" "_C" "7" "" "_LW" "0.70" ""
    "_M" "G-BORD-IN" "_C" "7" "" "_LW" "0.35" ""
    "_M" "G-TITLE" "_C" "1" "" "_LW" "0.35" ""
    "_M" "G-TTLB" "_C" "7" "" "_LW" "0.25" ""
    "_M" "G-QA" "_C" "1" "" "_LW" "0.50" ""
    "_M" "A-WALL" "_C" "250" "" "_LW" "0.50" ""
    "_M" "A-GLAZ" "_C" "140" "" "_LW" "0.25" ""
    "_M" "C-PROP" "_C" "1" "" "_LW" "0.50" ""
    "_M" "C-GRADE" "_C" "8" "" "_LW" "0.35" ""
    "_M" "M-DUCT" "_C" "140" "" "_LW" "0.35" ""
    "_M" "E-POWR" "_C" "1" "" "_LW" "0.50" ""
    "_M" "P-SANR" "_C" "30" "" "_LW" "0.40" ""
    "_M" "G-ANNO" "_C" "7" "" "_LW" "0.25" ""
    ""
  )
)

(defun bpl:layout-exists (name / rec nm hit)
  (setq rec (dictsearch (namedobjdict) "ACAD_LAYOUT") hit nil)
  (while (and rec (not hit))
    (cond
      ((= (caar rec) 3)
        (setq nm (cdar rec) rec (cdr rec))
        (if (= (strcase nm) (strcase name)) (setq hit T))
      )
      (T (setq rec (cdr rec)))
    )
  )
  hit
)

(defun bpl:ensure-layout (name)
  (cond
    ((bpl:layout-exists name) name)
    ((bpl:layout-exists "Layout1")
      (command-s "_.LAYOUT" "_Rename" "Layout1" name) name)
    (T (command-s "_.LAYOUT" "_New" name) name)
  )
)

(defun bpl:wipe (layout / ss)
  (setvar "TILEMODE" 0)
  (setvar "CTAB" layout)
  (command-s "_.PSPACE")
  (setq ss (ssget "_X" (list '(0 . "~VIEWPORT") (cons 410 layout))))
  (if ss (command-s "_.ERASE" ss ""))
)

(defun bpl:rect (x1 y1 x2 y2)
  (command-s "_.RECTANG" (list x1 y1) (list x2 y2))
)

(defun bpl:line (x1 y1 x2 y2)
  (command-s "_.LINE" (list x1 y1) (list x2 y2) "")
)

(defun bpl:t (h x y s)
  (command-s "_.TEXT" "_Style" "GALLERY-BOLD" (list x y) h 0.0 s)
)

(defun bpl:tc (h x y s)
  (command-s "_.TEXT" "_Style" "GALLERY-BOLD" "_Justify" "_MC" (list x y) h 0.0 s)
)

(defun bpl:lines (h x y lines / s)
  (foreach s lines
    (bpl:t h x y s)
    (setq y (- y (+ h 0.06)))
  )
)

(defun bpl:pick-media (media / s hit fallback)
  (foreach s media
    (cond
      ((and (wcmatch (strcase s) "*36.00*X*24.00*") (wcmatch (strcase s) "*ARCH*"))
        (setq hit s))
      ((and (not fallback) (wcmatch (strcase s) "*36.00*X*24.00*"))
        (setq fallback s))
    )
  )
  (if hit hit fallback)
)

(defun bpl:page (layout / doc lay media picked)
  (vl-load-com)
  (setq doc (vla-get-ActiveDocument (vlax-get-acad-object)))
  (setq lay (vla-Item (vla-get-Layouts doc) layout))
  (vla-put-ConfigName lay "DWG To PDF.pc3")
  (vla-put-PaperUnits lay 0)
  (setq media (vlax-invoke lay 'GetCanonicalMediaNames))
  (setq picked "ARCH_full_bleed_D_(36.00_x_24.00_Inches)")
  (if (not (member picked media)) (setq picked (bpl:pick-media media)))
  (if picked (vla-put-CanonicalMediaName lay picked))
  (vla-put-PlotType lay 5)
  (vla-put-UseStandardScale lay :vlax-false)
  (vla-SetCustomScale lay 1.0 1.0)
  (vl-catch-all-apply 'vla-put-PlotRotation (list lay 0))
  (vl-catch-all-apply 'vla-put-CenterPlot (list lay :vlax-false))
  (vla-put-PlotWithLineweights lay :vlax-true)
  (vla-put-PlotWithPlotStyles lay :vlax-true)
  (vl-catch-all-apply 'vla-put-StyleSheet (list lay "monochrome.ctb"))
  (bpl:log (strcat "PAGE " layout " " (if picked picked "?")))
  picked
)

(defun bpl:plot (layout pdf)
  (if (findfile pdf) (vl-file-delete pdf))
  (setvar "CTAB" layout)
  (setvar "FILEDIA" 0)
  (setvar "CMDDIA" 0)
  (command-s "_.-PLOT" "Y" layout "DWG To PDF.pc3"
    "ARCH full bleed D (36.00 x 24.00 Inches)"
    "Inches" "Landscape" "N" "Layout" "1:1" "0,0"
    "Y" "monochrome.ctb" "Y" "N" "N" "N" pdf "N" "Y")
  (bpl:log (strcat "PLOT " layout " exists=" (if (findfile pdf) "1" "0")))
)

(defun bpl:boot ()
  (setvar "FILEDIA" 0)
  (setvar "CMDDIA" 0)
  (setvar "CMDECHO" 0)
  (setvar "ATTDIA" 0)
  (setvar "EXPERT" 5)
  (setvar "OSMODE" 0)
  (setvar "LWDISPLAY" 1)
  (setvar "LWUNITS" 1)
  (setvar "QTEXTMODE" 0)
  (setvar "FILLMODE" 1)
  (setvar "HPDLGMODE" 0)
  (setvar "INSUNITS" 1)
  (setvar "CECOLOR" "BYLAYER")
  (setvar "SECURELOAD" 0)
  (bpl:ensure-style)
  (bpl:layers)
)

(defun bpl:frame ()
  (setvar "CLAYER" "G-BORD")
  (bpl:rect 0.40 0.40 35.60 23.60)
  (setvar "CLAYER" "G-BORD-IN")
  (bpl:rect 0.55 0.55 35.45 23.45)
  (setvar "CLAYER" "G-BORD")
  (bpl:line 30.40 0.55 30.40 23.45)
)

(defun bpl:title (sheet title project disc / y)
  (setvar "CLAYER" "G-TITLE")
  (bpl:t 0.28 30.60 22.85 "BUILD")
  (bpl:t 0.16 30.60 22.45 "PLUMB")
  (bpl:t 0.16 33.10 22.45 "LEVEL")
  (setvar "CLAYER" "G-TTLB")
  (bpl:t 0.08 30.60 22.05 "SAN DIEGO PERMIT SET")
  (bpl:line 30.55 21.90 35.40 21.90)
  (setvar "CLAYER" "G-TITLE")
  (bpl:t 0.22 30.60 21.45 sheet)
  (bpl:lines 0.09 30.60 21.10 (list title project disc))
  (setvar "CLAYER" "G-QA")
  (bpl:rect 30.60 18.55 35.35 19.85)
  (setvar "CLAYER" "G-TITLE")
  (bpl:tc 0.11 32.97 19.40 "DRAFTING QA PASSED")
  (bpl:tc 0.08 32.97 18.95 "READY FOR PE STAMP")
  (setvar "CLAYER" "G-TTLB")
  (bpl:t 0.08 30.60 18.20 "SHEET")
  (bpl:t 0.08 32.40 18.20 "DATE")
  (bpl:t 0.08 30.60 17.85 sheet)
  (bpl:t 0.08 32.40 17.85 "12/15/2026")
  (bpl:t 0.07 30.60 17.40 "NOT FOR CONSTRUCTION")
  (bpl:t 0.07 30.60 17.10 "DEMO PERMIT SET")
  (setvar "CLAYER" "G-BORD-IN")
  (bpl:rect 30.60 1.00 35.35 4.40)
  (bpl:line 30.60 4.05 35.35 4.05)
  (bpl:line 31.40 1.00 31.40 4.05)
  (bpl:line 33.10 1.00 33.10 4.05)
  (setvar "CLAYER" "G-TTLB")
  (bpl:t 0.07 30.70 4.15 "REV")
  (bpl:t 0.07 31.55 4.15 "DATE")
  (bpl:t 0.07 33.25 4.15 "DESCRIPTION")
  (bpl:t 0.07 30.75 3.70 "0")
  (bpl:t 0.07 31.55 3.70 "12/15/2026")
  (bpl:t 0.065 33.20 3.70 "AUTOMATED DRAFT")
)

(defun bpl:note-block (title lines / y)
  (setvar "CLAYER" "G-TITLE")
  (bpl:t 0.12 0.80 5.15 title)
  (setvar "CLAYER" "G-ANNO")
  (setq y 4.80)
  (bpl:lines 0.09 0.80 y lines)
)

(defun bpl:hide-vps (layout / ss i e d)
  (setq ss (ssget "_X" (list '(0 . "VIEWPORT") (cons 410 layout))) i 0)
  (if ss
    (repeat (sslength ss)
      (setq e (ssname ss i) i (1+ i) d (entget e))
      (if (and (assoc 69 d) (/= (cdr (assoc 69 d)) 1))
        (entdel e)
      )
    )
  )
)

(defun bpl:sheet (layout sheet title project disc drawer pdf)
  (bpl:log (strcat "SHEET " layout))
  (bpl:ensure-layout layout)
  (bpl:wipe layout)
  (setvar "CLAYER" "G-ANNO")
  (bpl:frame)
  (bpl:title sheet title project disc)
  (apply drawer nil)
  (bpl:hide-vps layout)
  (command-s "_.PSPACE")
  (command-s "_.ZOOM" "_Extents")
  (command-s "_.REGENALL")
  (bpl:plot layout pdf)
)

(defun bpl:finish (dwg)
  (if (findfile dwg) (vl-file-delete dwg))
  (command-s "_.SAVEAS" "2018" dwg)
  (setvar "FILEDIA" 1)
  (setvar "CMDDIA" 1)
  (setvar "LWDISPLAY" 1)
  (bpl:log (strcat "SAVE " dwg " FILEDIA=" (itoa (getvar "FILEDIA"))))
)
