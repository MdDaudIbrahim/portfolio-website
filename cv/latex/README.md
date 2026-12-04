# Overleaf-Ready LaTeX CV (`cv/latex`)

Exact 1-page LaTeX replicas of Md. Daud Ibrahim's CV using crisp vector **Carlito** (open-source metric-compatible Calibri) + `microtype`, matching the exact palette, hierarchy, bold highlights, and 12 clickable links.

## Files
- `main.tex` — **With Formal Photo** (corporate / Grameenphone edition; uses `profile_cv_crop.jpg`)
- `main_nophoto.tex` — **No Photo (ATS Edition)** (centered header)
- `profile_cv_crop.jpg` — Pre-cropped 400×480 (508 DPI at 20×24mm) formal portrait
- `Overleaf_Upload_Package.zip` — Ready for 1-click upload to Overleaf

## How to Compile on Overleaf (3 Steps)
1. Go to [Overleaf](https://www.overleaf.com/) → **New Project** → **Upload Project** → upload `Overleaf_Upload_Package.zip` (or copy-paste `main.tex` and upload `profile_cv_crop.jpg`).
2. Keep the default compiler set to **pdfLaTeX** (Menu → Compiler → `pdfLaTeX`).
3. Click **Recompile** → download the crisp 1-page vector PDF.
   - To compile the No-Photo ATS version instead: Menu → **Main document** → select `main_nophoto.tex` → **Recompile**.

## Tuning Spacing (If You Edit Content Later)
At the top of `main.tex` and `main_nophoto.tex`, adjust `\cvsecgap`, `\cvprojgap`, or `\cvskillgap` by `±0.5pt` to fine-tune bottom whitespace while keeping strict 1-page fit.
