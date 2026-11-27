"""
Generates Md. Daud Ibrahim's minimalist, ATS-friendly CV in both:
  - DOCX (cv/Md_Daud_Ibrahim_CV.docx + public/Md_Daud_Ibrahim_CV.docx)
  - PDF  (cv/Md_Daud_Ibrahim_CV.pdf  + public/Md_Daud_Ibrahim_CV.pdf)
Uses only verified factual data from cv/cv_data.json and the real photograph at public/assets/profile.jpg.
"""

import base64
import html
import json
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

from PIL import Image, ImageOps
from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Mm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent.parent
CV_DIR = ROOT / "cv"
PUBLIC_DIR = ROOT / "public"
CROPPED_PHOTO = CV_DIR / "profile_cv_crop.jpg"

VARIANTS = [
    {
        "label": "public",
        "data_path": CV_DIR / "public" / "cv_data_public.json",
        "docx_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public.docx",
        "html_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public.html",
        "pdf_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public.pdf",
        "sync_to_website": True,
    },
    {
        "label": "private",
        "data_path": CV_DIR / "private" / "cv_data_private.json",
        "docx_out": CV_DIR / "private" / "Md_Daud_Ibrahim_CV_Private_Full_Thesis.docx",
        "html_out": CV_DIR / "private" / "Md_Daud_Ibrahim_CV_Private_Full_Thesis.html",
        "pdf_out": CV_DIR / "private" / "Md_Daud_Ibrahim_CV_Private_Full_Thesis.pdf",
        "sync_to_website": False,
    },
]


def prepare_photo(src: Path, dest: Path) -> Path:
    """Create a clean, crisp portrait crop (4:4.8 ratio) from the user's real photograph."""
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    w, h = im.size
    # Upper-centered crop framing head and shoulders naturally
    target_ratio = 4.0 / 4.8
    cur_ratio = w / h
    if cur_ratio > target_ratio:
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        box = (left, 0, left + new_w, h)
    else:
        new_h = int(w / target_ratio)
        # Bias slightly toward top so head is never clipped
        top = max(0, int((h - new_h) * 0.14))
        box = (0, top, w, min(h, top + new_h))
    cropped = im.crop(box).resize((420, 504), Image.Resampling.LANCZOS)
    cropped.save(dest, format="JPEG", quality=93, optimize=True)
    return dest


# ---------- DOCX Helpers ----------

def set_cell_margins(cell, top=0, bottom=0, left=0, right=0):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def remove_table_borders(table):
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        "</w:tblBorders>"
    )
    tblPr.append(borders)


def add_bottom_border(paragraph, color="222222", sz="6"):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="{sz}" w:space="3" w:color="{color}"/>'
        "</w:pBdr>"
    )
    pPr.append(pBdr)


def add_hyperlink(paragraph, text, url, font_size=9.0, color_hex="262626", underline=False):
    part = paragraph.part
    r_id = part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)

    new_run = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")

    rFonts = OxmlElement("w:rFonts")
    rFonts.set(qn("w:ascii"), "Calibri")
    rFonts.set(qn("w:hAnsi"), "Calibri")
    rPr.append(rFonts)

    c = OxmlElement("w:color")
    c.set(qn("w:val"), color_hex)
    rPr.append(c)

    sz = OxmlElement("w:sz")
    sz.set(qn("w:val"), str(int(font_size * 2)))
    rPr.append(sz)
    szCs = OxmlElement("w:szCs")
    szCs.set(qn("w:val"), str(int(font_size * 2)))
    rPr.append(szCs)

    if underline:
        u = OxmlElement("w:u")
        u.set(qn("w:val"), "single")
        rPr.append(u)

    new_run.append(rPr)
    t = OxmlElement("w:t")
    t.text = text
    new_run.append(t)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def add_right_tab_stop(paragraph, pos_dxa):
    pPr = paragraph._p.get_or_add_pPr()
    tabs = OxmlElement("w:tabs")
    tab = OxmlElement("w:tab")
    tab.set(qn("w:val"), "right")
    tab.set(qn("w:pos"), str(pos_dxa))
    tabs.append(tab)
    pPr.append(tabs)


def set_run_style(run, size=9.5, bold=False, italic=False, color=(26, 26, 26), font="Calibri"):
    run.font.name = font
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor(*color)


def add_section_heading(doc, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(title.upper())
    set_run_style(r, size=10.5, bold=True, color=(17, 17, 17))
    rPr = r._r.get_or_add_rPr()
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:val"), "18")
    rPr.append(spacing)
    add_bottom_border(p, color="BFBFBF", sz="6")
    return p


def build_docx(data: dict, photo_file: Path, out_path: Path):
    doc = Document()

    # Configure A4 page with balanced minimalist margins (14mm top/bottom, 15mm left/right)
    section = doc.sections[0]
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.top_margin = Mm(13)
    section.bottom_margin = Mm(13)
    section.left_margin = Mm(15)
    section.right_margin = Mm(15)

    # Usable width = 180mm = 10205 dxa
    usable_dxa = 10205

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(9.5)
    normal.font.color.rgb = RGBColor(26, 26, 26)

    # ---- HEADER (Borderless 2-cell table: Left Identity/Contact, Right Real Photo) ----
    hdr_table = doc.add_table(rows=1, cols=2)
    hdr_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_table.autofit = False
    remove_table_borders(hdr_table)

    left_w = 8450
    right_w = usable_dxa - left_w

    cell_l = hdr_table.cell(0, 0)
    cell_r = hdr_table.cell(0, 1)
    cell_l.width = Inches(left_w / 1440.0)
    cell_r.width = Inches(right_w / 1440.0)
    cell_l.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    cell_r.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    set_cell_margins(cell_l, top=0, bottom=60, left=0, right=140)
    set_cell_margins(cell_r, top=0, bottom=60, left=80, right=0)

    # Set explicit DXA widths in XML for Google Docs + Word compatibility
    tblGrid = hdr_table._tbl.tblGrid
    if tblGrid is not None:
        for idx, w_val in enumerate((left_w, right_w)):
            if idx < len(tblGrid):
                tblGrid[idx].set(qn("w:w"), str(w_val))
    for c, w_val in ((cell_l, left_w), (cell_r, right_w)):
        tcPr = c._tc.get_or_add_tcPr()
        tcW = tcPr.find(qn("w:tcW"))
        if tcW is None:
            tcW = OxmlElement("w:tcW")
            tcPr.append(tcW)
        tcW.set(qn("w:w"), str(w_val))
        tcW.set(qn("w:type"), "dxa")

    # Left: Name, Headline, Availability, Contact Links
    p_name = cell_l.paragraphs[0]
    p_name.paragraph_format.space_before = Pt(0)
    p_name.paragraph_format.space_after = Pt(2)
    r_name = p_name.add_run(data["name"].upper())
    set_run_style(r_name, size=20, bold=True, color=(15, 15, 15))

    p_head = cell_l.add_paragraph()
    p_head.paragraph_format.space_before = Pt(0)
    p_head.paragraph_format.space_after = Pt(2.5)
    r_head = p_head.add_run(data["headline"])
    set_run_style(r_head, size=10.2, bold=True, color=(55, 55, 55))

    p_avail = cell_l.add_paragraph()
    p_avail.paragraph_format.space_before = Pt(0)
    p_avail.paragraph_format.space_after = Pt(5)
    r_avail = p_avail.add_run(data["availability"])
    set_run_style(r_avail, size=9.0, italic=True, color=(75, 75, 75))

    p_c1 = cell_l.add_paragraph()
    p_c1.paragraph_format.space_before = Pt(0)
    p_c1.paragraph_format.space_after = Pt(1.5)
    set_run_style(p_c1.add_run(f"{data['location']}   |   "), size=8.8, color=(55, 55, 55))
    add_hyperlink(p_c1, data["email"], f"mailto:{data['email']}", font_size=8.8, color_hex="1F1F1F")
    set_run_style(p_c1.add_run(f"   |   {data['phone']}"), size=8.8, color=(55, 55, 55))

    p_c2 = cell_l.add_paragraph()
    p_c2.paragraph_format.space_before = Pt(0)
    p_c2.paragraph_format.space_after = Pt(0)
    add_hyperlink(p_c2, data["website"]["label"], data["website"]["url"], font_size=8.8, color_hex="1F1F1F")
    set_run_style(p_c2.add_run("   |   "), size=8.8, color=(120, 120, 120))
    add_hyperlink(p_c2, data["github"]["label"], data["github"]["url"], font_size=8.8, color_hex="1F1F1F")
    set_run_style(p_c2.add_run("   |   "), size=8.8, color=(120, 120, 120))
    add_hyperlink(p_c2, data["linkedin"]["label"], data["linkedin"]["url"], font_size=8.8, color_hex="1F1F1F")

    # Right: Real Photograph
    p_img = cell_r.paragraphs[0]
    p_img.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_img.paragraph_format.space_before = Pt(0)
    p_img.paragraph_format.space_after = Pt(0)
    p_img.add_run().add_picture(str(photo_file), width=Mm(26.5))

    # Divider under header
    p_div = doc.add_paragraph()
    p_div.paragraph_format.space_before = Pt(2)
    p_div.paragraph_format.space_after = Pt(2)
    add_bottom_border(p_div, color="1A1A1A", sz="10")

    # ---- PROFESSIONAL SUMMARY ----
    add_section_heading(doc, "Professional Summary")
    p_sum = doc.add_paragraph()
    p_sum.paragraph_format.space_before = Pt(0)
    p_sum.paragraph_format.space_after = Pt(3)
    p_sum.paragraph_format.line_spacing = 1.15
    set_run_style(p_sum.add_run(data["summary"]), size=9.4, color=(38, 38, 38))

    # ---- EDUCATION ----
    add_section_heading(doc, "Education")
    for idx, edu in enumerate(data["education"]):
        p_e1 = doc.add_paragraph()
        p_e1.paragraph_format.space_before = Pt(0 if idx == 0 else 4)
        p_e1.paragraph_format.space_after = Pt(1)
        p_e1.paragraph_format.keep_with_next = True
        add_right_tab_stop(p_e1, usable_dxa)
        set_run_style(p_e1.add_run(edu["degree"]), size=9.6, bold=True, color=(17, 17, 17))
        set_run_style(p_e1.add_run(f"\t{edu['period']}"), size=9.0, bold=False, color=(80, 80, 80))

        p_e2 = doc.add_paragraph()
        p_e2.paragraph_format.space_before = Pt(0)
        p_e2.paragraph_format.space_after = Pt(1)
        add_right_tab_stop(p_e2, usable_dxa)
        set_run_style(p_e2.add_run(edu["institution"]), size=9.2, italic=True, color=(55, 55, 55))
        set_run_style(p_e2.add_run(f"\t{edu['location']}"), size=8.8, color=(95, 95, 95))

        if edu.get("details"):
            p_e3 = doc.add_paragraph()
            p_e3.paragraph_format.space_before = Pt(0)
            p_e3.paragraph_format.space_after = Pt(2)
            set_run_style(p_e3.add_run(edu["details"]), size=8.9, color=(65, 65, 65))

    # ---- RESEARCH / THESIS (only when present, e.g. Private CV) ----
    res = data.get("research")
    if res:
        add_section_heading(doc, "Research / Thesis")
        p_r1 = doc.add_paragraph()
        p_r1.paragraph_format.space_before = Pt(0)
        p_r1.paragraph_format.space_after = Pt(1.5)
        p_r1.paragraph_format.keep_with_next = True
        set_run_style(p_r1.add_run(res["title"]), size=9.6, bold=True, color=(17, 17, 17))

        p_r2 = doc.add_paragraph()
        p_r2.paragraph_format.space_before = Pt(0)
        p_r2.paragraph_format.space_after = Pt(2)
        set_run_style(p_r2.add_run(res["status"]), size=8.9, italic=True, color=(75, 75, 75))

        p_r3 = doc.add_paragraph()
        p_r3.paragraph_format.space_before = Pt(0)
        p_r3.paragraph_format.space_after = Pt(2)
        p_r3.paragraph_format.line_spacing = 1.14
        set_run_style(p_r3.add_run(res["description"]), size=9.2, color=(38, 38, 38))

        p_r4 = doc.add_paragraph()
        p_r4.paragraph_format.space_before = Pt(0)
        p_r4.paragraph_format.space_after = Pt(2)
        set_run_style(p_r4.add_run("Technologies & Methods: "), size=9.0, bold=True, color=(30, 30, 30))
        set_run_style(p_r4.add_run(res["methods"]), size=9.0, color=(55, 55, 55))

    # ---- WORK EXPERIENCE ----
    add_section_heading(doc, "Work Experience")
    for exp in data["experience"]:
        p_x1 = doc.add_paragraph()
        p_x1.paragraph_format.space_before = Pt(0)
        p_x1.paragraph_format.space_after = Pt(1)
        p_x1.paragraph_format.keep_with_next = True
        add_right_tab_stop(p_x1, usable_dxa)
        set_run_style(
            p_x1.add_run(f"{exp['role']} ({exp['type']})"),
            size=9.6,
            bold=True,
            color=(17, 17, 17),
        )
        set_run_style(p_x1.add_run(f"\t{exp['location']}"), size=8.9, color=(80, 80, 80))

        p_x2 = doc.add_paragraph()
        p_x2.paragraph_format.space_before = Pt(0)
        p_x2.paragraph_format.space_after = Pt(3)
        set_run_style(p_x2.add_run(exp["organization"]), size=9.2, italic=True, color=(55, 55, 55))

        for b in exp["bullets"]:
            pb = doc.add_paragraph(style="List Bullet")
            pb.paragraph_format.space_before = Pt(0)
            pb.paragraph_format.space_after = Pt(2)
            pb.paragraph_format.line_spacing = 1.13
            set_run_style(pb.add_run(b), size=9.2, color=(38, 38, 38))

    # ---- TECHNICAL SKILLS ----
    add_section_heading(doc, "Technical Skills")
    for sk in data["skills"]:
        ps = doc.add_paragraph()
        ps.paragraph_format.space_before = Pt(0)
        ps.paragraph_format.space_after = Pt(2.2)
        ps.paragraph_format.line_spacing = 1.14
        set_run_style(ps.add_run(f"{sk['category']}: "), size=9.2, bold=True, color=(20, 20, 20))
        set_run_style(ps.add_run(sk["items"]), size=9.2, color=(45, 45, 45))

    # If no research section (Public CV), place Leadership & Activities on Page 1 for balanced 2-page layout
    if not res:
        add_section_heading(doc, "Leadership & Extracurricular Activities")
        for act in data["activities"]:
            pa = doc.add_paragraph(style="List Bullet")
            pa.paragraph_format.space_before = Pt(0)
            pa.paragraph_format.space_after = Pt(2)
            pa.paragraph_format.line_spacing = 1.13
            set_run_style(pa.add_run(act), size=9.2, color=(38, 38, 38))

    # ---- PAGE 2: SELECTED PROJECTS ----
    p_brk = doc.add_paragraph()
    p_brk.paragraph_format.space_before = Pt(0)
    p_brk.paragraph_format.space_after = Pt(0)
    p_brk.paragraph_format.page_break_before = True
    # Reuse p_brk as the Projects section heading so there is no blank top line
    p_brk.paragraph_format.space_after = Pt(4)
    p_brk.paragraph_format.keep_with_next = True
    r_proj_hdr = p_brk.add_run("SELECTED PROJECTS")
    set_run_style(r_proj_hdr, size=10.5, bold=True, color=(17, 17, 17))
    rPr = r_proj_hdr._r.get_or_add_rPr()
    sp = OxmlElement("w:spacing")
    sp.set(qn("w:val"), "18")
    rPr.append(sp)
    add_bottom_border(p_brk, color="BFBFBF", sz="6")

    for idx, proj in enumerate(data["projects"]):
        p_p1 = doc.add_paragraph()
        p_p1.paragraph_format.space_before = Pt(0 if idx == 0 else 5)
        p_p1.paragraph_format.space_after = Pt(1)
        p_p1.paragraph_format.keep_with_next = True
        add_right_tab_stop(p_p1, usable_dxa)
        set_run_style(p_p1.add_run(proj["name"]), size=9.5, bold=True, color=(17, 17, 17))
        if proj.get("stack"):
            set_run_style(p_p1.add_run(f"  —  {proj['stack']}"), size=8.6, color=(88, 88, 88))
        set_run_style(p_p1.add_run("\t"), size=8.5, color=(80, 80, 80))
        add_hyperlink(p_p1, proj["link_label"], proj["link_url"], font_size=8.4, color_hex="404040")

        p_p2 = doc.add_paragraph()
        p_p2.paragraph_format.space_before = Pt(0)
        p_p2.paragraph_format.space_after = Pt(1.5)
        p_p2.paragraph_format.line_spacing = 1.13
        set_run_style(p_p2.add_run(proj["description"]), size=9.0, color=(42, 42, 42))

    # ---- LEADERSHIP & EXTRACURRICULAR ACTIVITIES (on Page 2 when Research is on Page 1) ----
    if res:
        add_section_heading(doc, "Leadership & Extracurricular Activities")
        for act in data["activities"]:
            pa = doc.add_paragraph(style="List Bullet")
            pa.paragraph_format.space_before = Pt(0)
            pa.paragraph_format.space_after = Pt(2)
            pa.paragraph_format.line_spacing = 1.13
            set_run_style(pa.add_run(act), size=9.2, color=(38, 38, 38))

    doc.save(out_path)

    # Strip any empty directory entries from the ZIP for cloud/Word compatibility
    tmp_path = out_path.with_suffix(".clean.docx")
    with zipfile.ZipFile(out_path, "r") as zin, zipfile.ZipFile(
        tmp_path, "w", compression=zipfile.ZIP_DEFLATED
    ) as zout:
        for item in zin.infolist():
            if not item.filename.endswith("/"):
                zout.writestr(item, zin.read(item.filename))
    tmp_path.replace(out_path)


# ---------- HTML -> ATS PDF Helpers ----------

def esc(s: str) -> str:
    return html.escape(s or "", quote=True)


def build_html_and_pdf(data: dict, photo_file: Path, html_path: Path, pdf_path: Path):
    photo_b64 = base64.b64encode(photo_file.read_bytes()).decode("ascii")

    edu_html = []
    for e in data["education"]:
        det = f'<div class="sub-detail">{esc(e["details"])}</div>' if e.get("details") else ""
        edu_html.append(
            f"""
            <div class="entry">
              <div class="row-between">
                <div class="entry-title">{esc(e["degree"])}</div>
                <div class="entry-meta">{esc(e["period"])}</div>
              </div>
              <div class="row-between">
                <div class="entry-org">{esc(e["institution"])}</div>
                <div class="entry-loc">{esc(e["location"])}</div>
              </div>
              {det}
            </div>
            """
        )

    exp_html = []
    for x in data["experience"]:
        bullets = "".join(f"<li>{esc(b)}</li>" for b in x["bullets"])
        exp_html.append(
            f"""
            <div class="entry">
              <div class="row-between">
                <div class="entry-title">{esc(x["role"])} ({esc(x["type"])})</div>
                <div class="entry-meta">{esc(x["location"])}</div>
              </div>
              <div class="entry-org">{esc(x["organization"])}</div>
              <ul class="bullet-list">{bullets}</ul>
            </div>
            """
        )

    skills_html = "".join(
        f'<div class="skill-row"><span class="skill-cat">{esc(s["category"])}:</span> '
        f'<span class="skill-items">{esc(s["items"])}</span></div>'
        for s in data["skills"]
    )

    projects_html = []
    for p in data["projects"]:
        stack_part = f' <span class="proj-stack">— {esc(p["stack"])}</span>' if p.get("stack") else ""
        projects_html.append(
            f"""
            <div class="proj-entry">
              <div class="row-between">
                <div class="proj-head"><span class="entry-title">{esc(p["name"])}</span>{stack_part}</div>
                <a class="proj-link" href="{esc(p["link_url"])}">{esc(p["link_label"])}</a>
              </div>
              <p class="proj-desc">{esc(p["description"])}</p>
            </div>
            """
        )

    acts_html = "".join(f"<li>{esc(a)}</li>" for a in data["activities"])

    res = data.get("research")
    research_section_html = (
        f"""
  <section>
    <h2>Research / Thesis</h2>
    <div class="research-title">{esc(res["title"])}</div>
    <div class="research-status">{esc(res["status"])}</div>
    <p class="research-desc">{esc(res["description"])}</p>
    <div class="research-methods"><strong>Technologies &amp; Methods:</strong> {esc(res["methods"])}</div>
  </section>
"""
        if res
        else ""
    )
    activities_section_html = f"""
  <section>
    <h2>Leadership &amp; Extracurricular Activities</h2>
    <ul class="bullet-list">{acts_html}</ul>
  </section>
"""
    activities_page1 = "" if res else activities_section_html
    activities_page2 = activities_section_html if res else ""

    doc_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>{esc(data["name"])} — Curriculum Vitae</title>
  <style>
    @page {{
      size: A4 portrait;
      margin: 13mm 15mm 13mm 15mm;
    }}
    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}
    body {{
      font-family: "Segoe UI", "Calibri", "Arial", -apple-system, BlinkMacSystemFont, sans-serif;
      color: #141414;
      background: #ffffff;
      font-size: 9.6pt;
      line-height: 1.46;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }}
    a {{
      color: #1a1a1a;
      text-decoration: none;
    }}
    .header {{
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 14px;
      padding-bottom: 10px;
      border-bottom: 1.5px solid #141414;
      margin-bottom: 11px;
    }}
    .header-left {{
      flex: 1;
      min-width: 0;
    }}
    h1 {{
      font-size: 20pt;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #0e0e0e;
      line-height: 1.1;
      margin-bottom: 4px;
    }}
    .headline {{
      font-size: 10pt;
      font-weight: 600;
      color: #2f2f2f;
      margin-bottom: 3px;
    }}
    .availability {{
      font-size: 8.9pt;
      font-style: italic;
      color: #4a4a4a;
      margin-bottom: 7px;
    }}
    .contact-line {{
      font-size: 8.6pt;
      color: #2b2b2b;
      line-height: 1.5;
    }}
    .sep {{
      color: #999999;
      margin: 0 5px;
    }}
    .photo {{
      width: 26.5mm;
      height: 31.8mm;
      object-fit: cover;
      object-position: top center;
      border: 0.75px solid #d0d0d0;
      border-radius: 2px;
      display: block;
      flex-shrink: 0;
    }}
    section {{
      margin-bottom: 13px;
    }}
    h2 {{
      font-size: 9.9pt;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #111111;
      padding-bottom: 3.5px;
      border-bottom: 0.9px solid #bdbdbd;
      margin-bottom: 7px;
      page-break-after: avoid;
      break-after: avoid;
    }}
    .summary {{
      font-size: 9.3pt;
      color: #262626;
      line-height: 1.46;
      text-align: left;
    }}
    .entry {{
      margin-bottom: 7px;
      page-break-inside: avoid;
      break-inside: avoid;
    }}
    .entry:last-child {{
      margin-bottom: 0;
    }}
    .row-between {{
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
    }}
    .entry-title {{
      font-size: 9.5pt;
      font-weight: 700;
      color: #111111;
    }}
    .entry-meta {{
      font-size: 8.7pt;
      color: #4d4d4d;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .entry-org {{
      font-size: 9.1pt;
      font-style: italic;
      color: #363636;
    }}
    .entry-loc {{
      font-size: 8.6pt;
      color: #5c5c5c;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .sub-detail {{
      font-size: 8.8pt;
      color: #444444;
      margin-top: 1.5px;
    }}
    .research-title {{
      font-size: 9.6pt;
      font-weight: 700;
      color: #111111;
      margin-bottom: 2px;
    }}
    .research-status {{
      font-size: 8.8pt;
      font-style: italic;
      color: #4a4a4a;
      margin-bottom: 3px;
    }}
    .research-desc {{
      font-size: 9.1pt;
      color: #262626;
      margin-bottom: 3px;
    }}
    .research-methods {{
      font-size: 8.9pt;
      color: #333333;
    }}
    .bullet-list {{
      margin-top: 3px;
      padding-left: 16px;
    }}
    .bullet-list li {{
      font-size: 9.1pt;
      color: #262626;
      margin-bottom: 2.5px;
      line-height: 1.4;
    }}
    .bullet-list li:last-child {{
      margin-bottom: 0;
    }}
    .skill-row {{
      font-size: 9.1pt;
      margin-bottom: 3px;
      line-height: 1.4;
    }}
    .skill-cat {{
      font-weight: 700;
      color: #141414;
    }}
    .skill-items {{
      color: #2c2c2c;
    }}
    .page-two {{
      page-break-before: always;
      break-before: page;
    }}
    .proj-entry {{
      margin-bottom: 10px;
      page-break-inside: avoid;
      break-inside: avoid;
    }}
    .proj-entry:last-child {{
      margin-bottom: 0;
    }}
    .proj-head {{
      min-width: 0;
    }}
    .proj-stack {{
      font-size: 8.4pt;
      color: #555555;
      font-weight: 400;
    }}
    .proj-link {{
      font-size: 8.3pt;
      color: #444444;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .proj-desc {{
      font-size: 8.95pt;
      color: #292929;
      margin-top: 1.5px;
      line-height: 1.38;
    }}
  </style>
</head>
<body>
  <header class="header">
    <div class="header-left">
      <h1>{esc(data["name"])}</h1>
      <div class="headline">{esc(data["headline"])}</div>
      <div class="availability">{esc(data["availability"])}</div>
      <div class="contact-line">
        <span>{esc(data["location"])}</span><span class="sep">|</span><a href="mailto:{esc(data["email"])}">{esc(data["email"])}</a><span class="sep">|</span><span>{esc(data["phone"])}</span>
      </div>
      <div class="contact-line">
        <a href="{esc(data["website"]["url"])}">{esc(data["website"]["label"])}</a><span class="sep">|</span><a href="{esc(data["github"]["url"])}">{esc(data["github"]["label"])}</a><span class="sep">|</span><a href="{esc(data["linkedin"]["url"])}">{esc(data["linkedin"]["label"])}</a>
      </div>
    </div>
    <img class="photo" src="data:image/jpeg;base64,{photo_b64}" alt="{esc(data["name"])}" />
  </header>

  <section>
    <h2>Professional Summary</h2>
    <p class="summary">{esc(data["summary"])}</p>
  </section>

  <section>
    <h2>Education</h2>
    {"".join(edu_html)}
  </section>
{research_section_html}
  <section>
    <h2>Work Experience</h2>
    {"".join(exp_html)}
  </section>

  <section>
    <h2>Technical Skills</h2>
    {skills_html}
  </section>
{activities_page1}
  <section class="page-two">
    <h2>Selected Projects</h2>
    {"".join(projects_html)}
  </section>
{activities_page2}
</body>
</html>
"""
    html_path.write_text(doc_html, encoding="utf-8")

    # Locate Chrome/Edge headless binary
    chrome_candidates = [
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
    ]
    browser_bin = next((p for p in chrome_candidates if p.exists()), None)
    if not browser_bin:
        raise RuntimeError("No Chrome or Edge executable found for PDF rendering.")

    file_uri = html_path.resolve().as_uri()
    cmd = [
        str(browser_bin),
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_path.resolve()}",
        file_uri,
    ]
    res_proc = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
    if res_proc.returncode != 0 or not pdf_path.exists():
        raise RuntimeError(f"PDF export failed: {res_proc.stderr}")


def verify_pdf(pdf_path: Path, tag: str):
    import pymupdf as fitz
    import pdfplumber

    doc = fitz.open(str(pdf_path))
    link_count = 0
    for idx, page in enumerate(doc, start=1):
        link_count += len([l for l in page.get_links() if l.get("uri")])
        if tag == "public":
            pix = page.get_pixmap(dpi=150)
            out_img = CV_DIR / f"preview_{tag}_page_{idx}.png"
            pix.save(str(out_img))

    with pdfplumber.open(str(pdf_path)) as pdf:
        total_chars = sum(len(page.extract_text() or "") for page in pdf.pages)

    print(
        f"[{tag.upper()}] Pages: {len(doc)} | Clickable links: {link_count} | ATS chars: {total_chars}"
    )


def main():
    cropped = None
    for v in VARIANTS:
        data_path: Path = v["data_path"]
        if not data_path.exists():
            print(f"[{v['label'].upper()}] Skipped (missing {data_path})")
            continue

        data = json.loads(data_path.read_text(encoding="utf-8"))
        if cropped is None:
            photo_src = ROOT / data["photo_path"]
            if not photo_src.exists():
                print(f"Photo missing: {photo_src}", file=sys.stderr)
                sys.exit(1)
            cropped = prepare_photo(photo_src, CROPPED_PHOTO)

        v["docx_out"].parent.mkdir(parents=True, exist_ok=True)
        docx_ok = True
        try:
            build_docx(data, cropped, v["docx_out"])
        except PermissionError:
            docx_ok = False
            print(
                f"[{v['label'].upper()}] WARNING: {v['docx_out'].name} is open in another app (Word) — close it to overwrite DOCX."
            )

        pdf_ok = True
        try:
            build_html_and_pdf(data, cropped, v["html_out"], v["pdf_out"])
            verify_pdf(v["pdf_out"], v["label"])
        except PermissionError:
            pdf_ok = False
            print(
                f"[{v['label'].upper()}] WARNING: {v['pdf_out'].name} is open in another app — close it to overwrite PDF."
            )

        if v["sync_to_website"]:
            if pdf_ok:
                shutil.copy2(v["pdf_out"], PUBLIC_DIR / "Md_Daud_Ibrahim_CV.pdf")
            if docx_ok:
                shutil.copy2(v["docx_out"], PUBLIC_DIR / "Md_Daud_Ibrahim_CV.docx")
            if v["html_out"].exists():
                shutil.copy2(v["html_out"], PUBLIC_DIR / "Md_Daud_Ibrahim_CV.html")
            print(f"[{v['label'].upper()}] Synced public CV files (PDF, DOCX, Print HTML) to {PUBLIC_DIR}")


if __name__ == "__main__":
    main()
