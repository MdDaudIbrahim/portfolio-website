"""
Generates Md. Daud Ibrahim's clean, airy, 1-page ATS-friendly CV in 2 public editions:
  1. With Photo  -> cv/public/Md_Daud_Ibrahim_CV_Public.{pdf,docx,html} (+ synced to public/Md_Daud_Ibrahim_CV.*)
  2. No Photo    -> cv/public/Md_Daud_Ibrahim_CV_Public_NoPhoto.{pdf,docx,html}

Design philosophy:
  - Generous gallery margins (11.5mm top/bottom, 14mm left/right) and readable 9.0pt body typography
  - Clean single-column ATS-safe layout, subtle steel-navy headings, crisp bullets (no cluttered symbols)
  - Strict 1-page guarantee + zero thesis IP leak verification
"""

import base64
import html
import json
import re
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

NAVY_HEX = "1E3A5F"
NAVY_RGB = (30, 58, 95)
LINK_HEX = "1D4E89"
DARK_RGB = (17, 24, 39)
BODY_RGB = (42, 47, 55)
MUTED_RGB = (96, 106, 120)

VARIANTS = [
    {
        "label": "public_photo",
        "with_photo": True,
        "data_path": CV_DIR / "public" / "cv_data_public.json",
        "docx_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public.docx",
        "html_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public.html",
        "pdf_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public.pdf",
        "sync_to_website": True,
    },
    {
        "label": "public_nophoto",
        "with_photo": False,
        "data_path": CV_DIR / "public" / "cv_data_public.json",
        "docx_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public_NoPhoto.docx",
        "html_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public_NoPhoto.html",
        "pdf_out": CV_DIR / "public" / "Md_Daud_Ibrahim_CV_Public_NoPhoto.pdf",
        "sync_to_website": False,
    },
]


def split_highlighted(text: str, terms: list[str]) -> list[tuple[str, bool]]:
    if not terms:
        return [(text, False)]
    pattern = re.compile("(" + "|".join(re.escape(t) for t in terms if t) + ")")
    parts: list[tuple[str, bool]] = []
    for chunk in pattern.split(text):
        if not chunk:
            continue
        parts.append((chunk, chunk in terms))
    return parts


def split_markdown_bold(text: str) -> list[tuple[str, bool]]:
    parts: list[tuple[str, bool]] = []
    for chunk in re.split(r"(\*\*[^*]+\*\*)", text):
        if not chunk:
            continue
        if chunk.startswith("**") and chunk.endswith("**") and len(chunk) > 4:
            parts.append((chunk[2:-2], True))
        else:
            parts.append((chunk, False))
    return parts


def prepare_photo(src: Path, dest: Path) -> Path:
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    w, h = im.size
    target_ratio = 4.0 / 4.8
    cur_ratio = w / h
    if cur_ratio > target_ratio:
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        box = (left, 0, left + new_w, h)
    else:
        new_h = int(w / target_ratio)
        top = max(0, int((h - new_h) * 0.14))
        box = (0, top, w, min(h, top + new_h))
    cropped = im.crop(box).resize((400, 480), Image.Resampling.LANCZOS)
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


def add_bottom_border(paragraph, color=NAVY_HEX, sz="8"):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="{sz}" w:space="3" w:color="{color}"/>'
        "</w:pBdr>"
    )
    pPr.append(pBdr)


def add_hyperlink(paragraph, text, url, font_size=8.8, color_hex=LINK_HEX, underline=True):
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


def set_run_style(run, size=9.0, bold=False, italic=False, color=BODY_RGB, font="Calibri"):
    run.font.name = font
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor(*color)


def add_section_heading(doc, title: str, space_before=7.5):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(3.5)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(title.upper())
    set_run_style(r, size=9.4, bold=True, color=NAVY_RGB)
    rPr = r._r.get_or_add_rPr()
    spacing = OxmlElement("w:spacing")
    spacing.set(qn("w:val"), "16")
    rPr.append(spacing)
    add_bottom_border(p, color=NAVY_HEX, sz="8")
    return p


def build_docx(data: dict, photo_file: Path, with_photo: bool, out_path: Path):
    doc = Document()

    section = doc.sections[0]
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.top_margin = Mm(8.0)
    section.bottom_margin = Mm(7.5)
    section.left_margin = Mm(13.0)
    section.right_margin = Mm(13.0)

    usable_dxa = 10431  # 184mm

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(8.6)
    normal.font.color.rgb = RGBColor(*BODY_RGB)

    # ---- HEADER ----
    if with_photo and photo_file and photo_file.exists():
        hdr = doc.add_table(rows=1, cols=2)
        hdr.alignment = WD_TABLE_ALIGNMENT.CENTER
        hdr.autofit = False
        remove_table_borders(hdr)

        left_w = 8700
        right_w = usable_dxa - left_w
        c_l, c_r = hdr.cell(0, 0), hdr.cell(0, 1)
        c_l.width = Inches(left_w / 1440.0)
        c_r.width = Inches(right_w / 1440.0)
        c_l.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        c_r.vertical_alignment = WD_ALIGN_VERTICAL.TOP
        set_cell_margins(c_l, top=0, bottom=30, left=0, right=120)
        set_cell_margins(c_r, top=0, bottom=30, left=40, right=0)

        p_name = c_l.paragraphs[0]
        p_name.paragraph_format.space_before = Pt(0)
        p_name.paragraph_format.space_after = Pt(2.0)
        set_run_style(p_name.add_run(data["name"]), size=20.0, bold=True, color=DARK_RGB)

        p_head = c_l.add_paragraph()
        p_head.paragraph_format.space_before = Pt(0)
        p_head.paragraph_format.space_after = Pt(2.0)
        set_run_style(p_head.add_run(data["headline"]), size=9.4, color=MUTED_RGB)

        p_contact = c_l.add_paragraph()
        p_contact.paragraph_format.space_before = Pt(0)
        p_contact.paragraph_format.space_after = Pt(1.8)
        set_run_style(p_contact.add_run(f"{data['phone']}  |  "), size=8.6, color=DARK_RGB)
        add_hyperlink(p_contact, data["email"], f"mailto:{data['email']}", font_size=8.6)
        set_run_style(p_contact.add_run("  |  "), size=8.6, color=MUTED_RGB)
        add_hyperlink(p_contact, data["website"]["label"], data["website"]["url"], font_size=8.6)
        set_run_style(p_contact.add_run("  |  "), size=8.6, color=MUTED_RGB)
        add_hyperlink(p_contact, data["github"]["label"], data["github"]["url"], font_size=8.6)
        set_run_style(p_contact.add_run("  |  "), size=8.6, color=MUTED_RGB)
        add_hyperlink(p_contact, data["linkedin"]["label"], data["linkedin"]["url"], font_size=8.6)

        p_avail = c_l.add_paragraph()
        p_avail.paragraph_format.space_before = Pt(0)
        p_avail.paragraph_format.space_after = Pt(0)
        set_run_style(
            p_avail.add_run(f"{data['location']}  ·  {data['availability']}"),
            size=8.3,
            italic=True,
            color=MUTED_RGB,
        )

        p_img = c_r.paragraphs[0]
        p_img.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p_img.paragraph_format.space_before = Pt(0)
        p_img.paragraph_format.space_after = Pt(0)
        p_img.add_run().add_picture(str(photo_file), width=Mm(21.5))
    else:
        p_name = doc.add_paragraph()
        p_name.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_name.paragraph_format.space_before = Pt(0)
        p_name.paragraph_format.space_after = Pt(2.0)
        set_run_style(p_name.add_run(data["name"]), size=20.5, bold=True, color=DARK_RGB)

        p_head = doc.add_paragraph()
        p_head.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_head.paragraph_format.space_before = Pt(0)
        p_head.paragraph_format.space_after = Pt(2.0)
        set_run_style(p_head.add_run(data["headline"]), size=9.5, color=MUTED_RGB)

        p_contact = doc.add_paragraph()
        p_contact.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_contact.paragraph_format.space_before = Pt(0)
        p_contact.paragraph_format.space_after = Pt(1.8)
        set_run_style(p_contact.add_run(f"{data['phone']}  |  "), size=8.7, color=DARK_RGB)
        add_hyperlink(p_contact, data["email"], f"mailto:{data['email']}", font_size=8.7)
        set_run_style(p_contact.add_run("  |  "), size=8.7, color=MUTED_RGB)
        add_hyperlink(p_contact, data["website"]["label"], data["website"]["url"], font_size=8.7)
        set_run_style(p_contact.add_run("  |  "), size=8.7, color=MUTED_RGB)
        add_hyperlink(p_contact, data["github"]["label"], data["github"]["url"], font_size=8.7)
        set_run_style(p_contact.add_run("  |  "), size=8.7, color=MUTED_RGB)
        add_hyperlink(p_contact, data["linkedin"]["label"], data["linkedin"]["url"], font_size=8.7)

        p_avail = doc.add_paragraph()
        p_avail.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_avail.paragraph_format.space_before = Pt(0)
        p_avail.paragraph_format.space_after = Pt(2.0)
        set_run_style(
            p_avail.add_run(f"{data['location']}  ·  {data['availability']}"),
            size=8.3,
            italic=True,
            color=MUTED_RGB,
        )

    # ---- PROFESSIONAL SUMMARY ----
    add_section_heading(doc, "Professional Summary", space_before=6.0)
    p_sum = doc.add_paragraph()
    p_sum.paragraph_format.space_before = Pt(0)
    p_sum.paragraph_format.space_after = Pt(2.0)
    p_sum.paragraph_format.line_spacing = 1.15
    set_run_style(p_sum.add_run(data["summary"]), size=8.9, color=BODY_RGB)

    # ---- EDUCATION ----
    add_section_heading(doc, "Education", space_before=7.0)
    for idx, edu in enumerate(data["education"]):
        if edu.get("compact"):
            p_c = doc.add_paragraph()
            p_c.paragraph_format.space_before = Pt(2.0)
            p_c.paragraph_format.space_after = Pt(1.0)
            add_right_tab_stop(p_c, usable_dxa)
            set_run_style(p_c.add_run(f"{edu['degree']} — "), size=8.7, bold=True, color=DARK_RGB)
            set_run_style(p_c.add_run(f"{edu['institution']} · {edu['details']}"), size=8.5, color=MUTED_RGB)
            set_run_style(p_c.add_run(f"\t{edu['period']}"), size=8.4, color=MUTED_RGB)
        else:
            p_e1 = doc.add_paragraph()
            p_e1.paragraph_format.space_before = Pt(0 if idx == 0 else 2.5)
            p_e1.paragraph_format.space_after = Pt(0.8)
            p_e1.paragraph_format.keep_with_next = True
            add_right_tab_stop(p_e1, usable_dxa)
            set_run_style(p_e1.add_run(edu["degree"]), size=9.1, bold=True, color=DARK_RGB)
            set_run_style(p_e1.add_run(f"\t{edu['period']}"), size=8.5, color=MUTED_RGB)

            p_e2 = doc.add_paragraph()
            p_e2.paragraph_format.space_before = Pt(0)
            p_e2.paragraph_format.space_after = Pt(1.5)
            set_run_style(
                p_e2.add_run(f"{edu['institution']}  ·  {edu['details']}"),
                size=8.6,
                color=MUTED_RGB,
            )

    # ---- WORK EXPERIENCE ----
    add_section_heading(doc, "Work Experience", space_before=7.0)
    for exp in data["experience"]:
        p_x1 = doc.add_paragraph()
        p_x1.paragraph_format.space_before = Pt(0)
        p_x1.paragraph_format.space_after = Pt(0.8)
        p_x1.paragraph_format.keep_with_next = True
        add_right_tab_stop(p_x1, usable_dxa)
        set_run_style(p_x1.add_run(f"{exp['role']} ({exp['type']})"), size=9.1, bold=True, color=DARK_RGB)
        set_run_style(p_x1.add_run(f"\t{exp['period']}"), size=8.5, color=MUTED_RGB)

        p_x2 = doc.add_paragraph()
        p_x2.paragraph_format.space_before = Pt(0)
        p_x2.paragraph_format.space_after = Pt(2.0)
        bold_terms = exp.get("bold_terms", [])
        for chunk, is_bold in split_highlighted(exp["organization"], bold_terms):
            if is_bold:
                set_run_style(p_x2.add_run(chunk), size=8.6, bold=True, italic=False, color=DARK_RGB)
            else:
                set_run_style(p_x2.add_run(chunk), size=8.6, italic=True, color=MUTED_RGB)
        set_run_style(
            p_x2.add_run(f"  ·  {exp['location']}"),
            size=8.6,
            italic=True,
            color=MUTED_RGB,
        )

        for b in exp["bullets"]:
            pb = doc.add_paragraph()
            pb.paragraph_format.left_indent = Mm(3.2)
            pb.paragraph_format.space_before = Pt(0)
            pb.paragraph_format.space_after = Pt(1.8)
            pb.paragraph_format.line_spacing = 1.14
            set_run_style(pb.add_run("•  "), size=8.7, bold=True, color=NAVY_RGB)
            set_run_style(pb.add_run(b), size=8.7, color=BODY_RGB)

    # ---- TECHNICAL SKILLS ----
    add_section_heading(doc, "Technical Skills", space_before=7.0)
    for sk in data["skills"]:
        ps = doc.add_paragraph()
        ps.paragraph_format.space_before = Pt(0)
        ps.paragraph_format.space_after = Pt(3.0)
        ps.paragraph_format.line_spacing = 1.2
        set_run_style(ps.add_run(f"{sk['category']}:  "), size=8.7, bold=True, color=DARK_RGB)
        set_run_style(ps.add_run(sk["items"]), size=8.65, color=BODY_RGB)

    # ---- PROJECTS ----
    p_proj_h = add_section_heading(doc, "Projects", space_before=5.5)
    all_proj = data.get("projects_all_link")
    if all_proj:
        add_right_tab_stop(p_proj_h, usable_dxa)
        set_run_style(p_proj_h.add_run("\t"), size=8.0, color=MUTED_RGB)
        add_hyperlink(
            p_proj_h,
            f"{all_proj['label']} ↗",
            all_proj["url"],
            font_size=8.0,
            color_hex=LINK_HEX,
        )
    for idx, proj in enumerate(data["projects"]):
        p_p1 = doc.add_paragraph()
        p_p1.paragraph_format.space_before = Pt(0 if idx == 0 else 3.2)
        p_p1.paragraph_format.space_after = Pt(0.5)
        p_p1.paragraph_format.keep_with_next = True
        add_right_tab_stop(p_p1, usable_dxa)
        set_run_style(p_p1.add_run(proj["name"]), size=8.85, bold=True, color=DARK_RGB)
        if proj.get("badge"):
            if proj.get("badge_bold"):
                set_run_style(p_p1.add_run(f"  ({proj['badge']})"), size=8.3, bold=True, color=DARK_RGB)
            else:
                set_run_style(p_p1.add_run(f"  ({proj['badge']})"), size=8.0, italic=True, color=MUTED_RGB)
        set_run_style(p_p1.add_run("\t"), size=8.2, color=MUTED_RGB)
        links = proj.get("links") or []
        for l_idx, lk in enumerate(links):
            if l_idx > 0:
                set_run_style(p_p1.add_run("  |  "), size=8.1, color=MUTED_RGB)
            add_hyperlink(p_p1, f"{lk['label']} ↗", lk["url"], font_size=8.25, color_hex=LINK_HEX)

        p_st = doc.add_paragraph()
        p_st.paragraph_format.space_before = Pt(0)
        p_st.paragraph_format.space_after = Pt(1.0)
        p_st.paragraph_format.keep_with_next = True
        set_run_style(p_st.add_run(proj["stack"]), size=8.0, italic=True, color=MUTED_RGB)

        for b in proj["bullets"]:
            pb = doc.add_paragraph()
            pb.paragraph_format.left_indent = Mm(3.0)
            pb.paragraph_format.space_before = Pt(0)
            pb.paragraph_format.space_after = Pt(0.9)
            pb.paragraph_format.line_spacing = 1.11
            set_run_style(pb.add_run("•  "), size=8.4, bold=True, color=NAVY_RGB)
            for chunk, is_bold in split_markdown_bold(b):
                set_run_style(
                    pb.add_run(chunk),
                    size=8.45,
                    bold=is_bold,
                    color=DARK_RGB if is_bold else BODY_RGB,
                )

    # ---- ACTIVITIES & INTERESTS ----
    add_section_heading(doc, "Activities & Interests", space_before=7.0)
    for act in data["activities"]:
        pa = doc.add_paragraph()
        pa.paragraph_format.space_before = Pt(0)
        pa.paragraph_format.space_after = Pt(1.6)
        pa.paragraph_format.line_spacing = 1.14
        set_run_style(pa.add_run(f"{act['label']} — "), size=8.65, bold=True, color=DARK_RGB)
        set_run_style(pa.add_run(act["text"]), size=8.65, color=BODY_RGB)

    # ---- LANGUAGES & SOFT SKILLS ----
    add_section_heading(doc, "Languages & Soft Skills", space_before=7.0)
    ft = doc.add_table(rows=1, cols=2)
    ft.alignment = WD_TABLE_ALIGNMENT.CENTER
    ft.autofit = False
    remove_table_borders(ft)
    left_w = 3700
    right_w = usable_dxa - left_w
    c_l, c_r = ft.cell(0, 0), ft.cell(0, 1)
    c_l.width = Inches(left_w / 1440.0)
    c_r.width = Inches(right_w / 1440.0)
    c_l.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    c_r.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    set_cell_margins(c_l, top=0, bottom=0, left=0, right=80)
    set_cell_margins(c_r, top=0, bottom=0, left=140, right=0)

    tcPr = c_r._tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        '<w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        "</w:tcBorders>"
    )
    tcPr.append(tcBorders)

    for idx, lang in enumerate(data["languages"]):
        p_l = c_l.paragraphs[0] if idx == 0 else c_l.add_paragraph()
        p_l.paragraph_format.space_before = Pt(0)
        p_l.paragraph_format.space_after = Pt(1.2)
        set_run_style(p_l.add_run(f"{lang['name']}  "), size=8.65, bold=True, color=DARK_RGB)
        set_run_style(p_l.add_run(lang["level"]), size=8.65, color=MUTED_RGB)

    for idx, line in enumerate(data["soft_skills"]):
        p_r = c_r.paragraphs[0] if idx == 0 else c_r.add_paragraph()
        p_r.paragraph_format.space_before = Pt(0)
        p_r.paragraph_format.space_after = Pt(1.2)
        set_run_style(p_r.add_run(line), size=8.65, color=BODY_RGB)

    doc.save(out_path)

    tmp_path = out_path.with_suffix(".clean.docx")
    with zipfile.ZipFile(out_path, "r") as zin, zipfile.ZipFile(
        tmp_path, "w", compression=zipfile.ZIP_DEFLATED
    ) as zout:
        for item in zin.infolist():
            if not item.filename.endswith("/"):
                zout.writestr(item, zin.read(item.filename))
    tmp_path.replace(out_path)


# ---------- HTML -> Airy 1-Page ATS PDF Helpers ----------

def esc(s: str) -> str:
    return html.escape(s or "", quote=True)


def build_html_and_pdf(data: dict, photo_file: Path, with_photo: bool, html_path: Path, pdf_path: Path):
    photo_b64 = (
        base64.b64encode(photo_file.read_bytes()).decode("ascii")
        if (with_photo and photo_file and photo_file.exists())
        else ""
    )

    if with_photo and photo_b64:
        header_html = f"""
  <header class="header header-photo">
    <div class="header-left">
      <h1>{esc(data["name"])}</h1>
      <div class="headline">{esc(data["headline"])}</div>
      <div class="contact-bar">
        <span>{esc(data["phone"])}</span><span class="sep">|</span><a href="mailto:{esc(data["email"])}">{esc(data["email"])}</a><span class="sep">|</span><a href="{esc(data["website"]["url"])}" target="_blank" rel="noopener noreferrer">{esc(data["website"]["label"])}</a><span class="sep">|</span><a href="{esc(data["github"]["url"])}" target="_blank" rel="noopener noreferrer">{esc(data["github"]["label"])}</a><span class="sep">|</span><a href="{esc(data["linkedin"]["url"])}" target="_blank" rel="noopener noreferrer">{esc(data["linkedin"]["label"])}</a>
      </div>
      <div class="availability">{esc(data["location"])} · {esc(data["availability"])}</div>
    </div>
    <img class="photo" src="data:image/jpeg;base64,{photo_b64}" alt="{esc(data["name"])}" />
  </header>
"""
    else:
        header_html = f"""
  <header class="header header-centered">
    <h1>{esc(data["name"])}</h1>
    <div class="headline">{esc(data["headline"])}</div>
    <div class="contact-bar">
      <span>{esc(data["phone"])}</span><span class="sep">|</span><a href="mailto:{esc(data["email"])}">{esc(data["email"])}</a><span class="sep">|</span><a href="{esc(data["website"]["url"])}" target="_blank" rel="noopener noreferrer">{esc(data["website"]["label"])}</a><span class="sep">|</span><a href="{esc(data["github"]["url"])}" target="_blank" rel="noopener noreferrer">{esc(data["github"]["label"])}</a><span class="sep">|</span><a href="{esc(data["linkedin"]["url"])}" target="_blank" rel="noopener noreferrer">{esc(data["linkedin"]["label"])}</a>
    </div>
    <div class="availability">{esc(data["location"])} · {esc(data["availability"])}</div>
  </header>
"""

    edu_html = []
    for e in data["education"]:
        if e.get("compact"):
            edu_html.append(
                f"""
            <div class="edu-compact row-between">
              <div><span class="edu-compact-deg">{esc(e["degree"])}</span> — <span class="entry-sub">{esc(e["institution"])} · {esc(e["details"])}</span></div>
              <div class="entry-meta">{esc(e["period"])}</div>
            </div>
            """
            )
        else:
            edu_html.append(
                f"""
            <div class="edu-entry">
              <div class="row-between">
                <div class="entry-title">{esc(e["degree"])}</div>
                <div class="entry-meta">{esc(e["period"])}</div>
              </div>
              <div class="entry-sub">{esc(e["institution"])} · {esc(e["details"])}</div>
            </div>
            """
            )

    exp_html = []
    for x in data["experience"]:
        bullets = "".join(
            f'<div class="bullet-line"><span class="dot">•</span><span>{esc(b)}</span></div>'
            for b in x["bullets"]
        )
        org_rendered = "".join(
            f'<span class="org-bold">{esc(chunk)}</span>' if is_bold else esc(chunk)
            for chunk, is_bold in split_highlighted(x["organization"], x.get("bold_terms", []))
        )
        exp_html.append(
            f"""
            <div class="exp-entry">
              <div class="row-between">
                <div class="entry-title">{esc(x["role"])} ({esc(x["type"])})</div>
                <div class="entry-meta">{esc(x["period"])}</div>
              </div>
              <div class="entry-org">{org_rendered} · {esc(x["location"])}</div>
              {bullets}
            </div>
            """
        )

    skills_html = "".join(
        f'<div class="skill-row"><span class="skill-cat">{esc(s["category"])}:</span> '
        f'<span class="skill-items">{esc(s["items"])}</span></div>'
        for s in data["skills"]
    )

    all_proj = data.get("projects_all_link")
    all_proj_html = (
        f'<a class="section-link" href="{esc(all_proj["url"])}" target="_blank" rel="noopener noreferrer">{esc(all_proj["label"])} ↗</a>'
        if all_proj
        else ""
    )

    projects_html = []
    for p in data["projects"]:
        badge_cls = "proj-badge-bold" if p.get("badge_bold") else "proj-badge"
        badge = f' <span class="{badge_cls}">({esc(p["badge"])})</span>' if p.get("badge") else ""
        links = p.get("links") or []
        links_html = '<span class="link-sep">|</span>'.join(
            f'<a class="proj-link" href="{esc(lk["url"])}" target="_blank" rel="noopener noreferrer">{esc(lk["label"])} ↗</a>'
            for lk in links
        )
        bullets = "".join(
            '<div class="bullet-line"><span class="dot">•</span><span>'
            + "".join(
                f'<strong class="b-hl">{esc(chunk)}</strong>' if is_bold else esc(chunk)
                for chunk, is_bold in split_markdown_bold(b)
            )
            + "</span></div>"
            for b in p["bullets"]
        )
        projects_html.append(
            f"""
            <div class="proj-entry">
              <div class="row-between">
                <div class="entry-title">{esc(p["name"])}{badge}</div>
                <div class="proj-links">{links_html}</div>
              </div>
              <div class="proj-stack">{esc(p["stack"])}</div>
              {bullets}
            </div>
            """
        )

    acts_html = "".join(
        f'<div class="act-line"><span class="act-lbl">{esc(a["label"])}</span> — {esc(a["text"])}</div>'
        for a in data["activities"]
    )
    langs_html = "".join(
        f'<div class="lang-row"><span class="lang-name">{esc(l["name"])}</span> <span class="lang-lvl">{esc(l["level"])}</span></div>'
        for l in data["languages"]
    )
    soft_html = "".join(f'<div class="soft-row">{esc(s)}</div>' for s in data["soft_skills"])

    doc_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>{esc(data["name"])} — Curriculum Vitae</title>
  <style>
    @page {{
      size: A4 portrait;
      margin: 8mm 13mm 7.5mm 13mm;
    }}
    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}
    body {{
      font-family: "Calibri", "Segoe UI", -apple-system, BlinkMacSystemFont, "Arial", sans-serif;
      color: #2a2f37;
      background: #ffffff;
      font-size: 8.5pt;
      line-height: 1.3;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }}
    a {{
      color: #1d4e89;
      text-decoration: underline;
      text-underline-offset: 2px;
      text-decoration-thickness: 0.7px;
    }}
    .header {{
      margin-bottom: 7px;
    }}
    .header-centered {{
      text-align: center;
    }}
    .header-photo {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
    }}
    .header-left {{
      flex: 1;
      min-width: 0;
    }}
    .photo {{
      width: 20mm;
      height: 24mm;
      object-fit: cover;
      object-position: top center;
      border: 0.8px solid #d1d5db;
      border-radius: 3px;
      display: block;
      flex-shrink: 0;
    }}
    h1 {{
      font-size: 19pt;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: #111827;
      line-height: 1.05;
      margin-bottom: 2px;
    }}
    .headline {{
      font-size: 9.1pt;
      font-weight: 500;
      color: #526071;
      margin-bottom: 2px;
    }}
    .contact-bar {{
      font-size: 8.4pt;
      color: #1f2937;
      margin-bottom: 1.8px;
    }}
    .sep {{
      color: #94a3b8;
      margin: 0 5px;
    }}
    .availability {{
      font-size: 8pt;
      font-style: italic;
      color: #606a78;
    }}
    section {{
      margin-bottom: 7px;
    }}
    section:last-child {{
      margin-bottom: 0;
    }}
    h2 {{
      font-size: 8.85pt;
      font-weight: 700;
      letter-spacing: 0.065em;
      text-transform: uppercase;
      color: #1e3a5f;
      padding-bottom: 1.8px;
      border-bottom: 1.1px solid #1e3a5f;
      margin-bottom: 4px;
      page-break-after: avoid;
      break-after: avoid;
    }}
    h2.heading-row {{
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
    }}
    .section-link {{
      font-size: 7.9pt;
      font-weight: 600;
      letter-spacing: 0;
      text-transform: none;
      color: #1d4e89;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .summary {{
      font-size: 8.45pt;
      color: #2a2f37;
      line-height: 1.34;
    }}
    .row-between {{
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
    }}
    .entry-title {{
      font-size: 8.75pt;
      font-weight: 700;
      color: #111827;
    }}
    .entry-meta {{
      font-size: 8.1pt;
      color: #606a78;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .entry-sub {{
      font-size: 8.15pt;
      color: #606a78;
    }}
    .entry-org {{
      font-size: 8.25pt;
      font-style: italic;
      color: #526071;
      margin-top: 0.5px;
      margin-bottom: 2px;
    }}
    .org-bold {{
      font-weight: 700;
      font-style: normal;
      color: #111827;
    }}
    .edu-entry {{
      margin-bottom: 2.5px;
    }}
    .edu-entry:last-child {{
      margin-bottom: 0;
    }}
    .edu-compact {{
      margin-top: 2px;
      font-size: 8.2pt;
    }}
    .edu-compact-deg {{
      font-weight: 700;
      color: #111827;
    }}
    .bullet-line {{
      display: flex;
      align-items: baseline;
      gap: 5.5px;
      padding-left: 3.5px;
      margin-top: 1.2px;
      font-size: 8.3pt;
      color: #2a2f37;
      line-height: 1.3;
    }}
    .dot {{
      color: #1e3a5f;
      font-weight: 700;
      flex-shrink: 0;
    }}
    .b-hl {{
      font-weight: 600;
      color: #111827;
    }}
    .skill-row {{
      font-size: 8.35pt;
      margin-bottom: 3.4px;
      line-height: 1.38;
      word-spacing: 0.06em;
    }}
    .skill-row:last-child {{
      margin-bottom: 0;
    }}
    .skill-cat {{
      font-weight: 700;
      color: #111827;
      margin-right: 3px;
    }}
    .skill-items {{
      color: #2a2f37;
    }}
    .proj-entry {{
      margin-bottom: 5px;
      page-break-inside: avoid;
      break-inside: avoid;
    }}
    .proj-entry:last-child {{
      margin-bottom: 0;
    }}
    .proj-badge {{
      font-size: 7.9pt;
      font-weight: 500;
      font-style: italic;
      color: #606a78;
    }}
    .proj-badge-bold {{
      font-size: 8.1pt;
      font-weight: 700;
      font-style: normal;
      color: #111827;
    }}
    .proj-stack {{
      font-size: 7.95pt;
      font-style: italic;
      color: #64748b;
      margin-top: 0.5px;
      margin-bottom: 1.5px;
    }}
    .proj-links {{
      display: inline-flex;
      align-items: baseline;
      gap: 5px;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .link-sep {{
      color: #94a3b8;
      font-size: 7.8pt;
    }}
    .proj-link {{
      font-size: 8.15pt;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
    }}
    .act-line {{
      font-size: 8.35pt;
      color: #2a2f37;
      margin-bottom: 2px;
      line-height: 1.32;
    }}
    .act-line:last-child {{
      margin-bottom: 0;
    }}
    .act-lbl {{
      font-weight: 700;
      color: #111827;
    }}
    .footer-grid {{
      display: grid;
      grid-template-columns: 35% 65%;
      align-items: start;
    }}
    .footer-left {{
      padding-right: 12px;
    }}
    .footer-right {{
      padding-left: 16px;
      border-left: 1px solid #cbd5e1;
    }}
    .lang-row, .soft-row {{
      font-size: 8.35pt;
      margin-bottom: 1.5px;
    }}
    .lang-name {{
      font-weight: 700;
      color: #111827;
      display: inline-block;
      min-width: 56px;
    }}
    .lang-lvl {{
      color: #606a78;
    }}
  </style>
</head>
<body>
{header_html}
  <section>
    <h2>Professional Summary</h2>
    <p class="summary">{esc(data["summary"])}</p>
  </section>

  <section>
    <h2>Education</h2>
    {"".join(edu_html)}
  </section>

  <section>
    <h2>Work Experience</h2>
    {"".join(exp_html)}
  </section>

  <section>
    <h2>Technical Skills</h2>
    {skills_html}
  </section>

  <section>
    <h2 class="heading-row"><span>Projects</span>{all_proj_html}</h2>
    {"".join(projects_html)}
  </section>

  <section>
    <h2>Activities &amp; Interests</h2>
    {acts_html}
  </section>

  <section>
    <h2>Languages &amp; Soft Skills</h2>
    <div class="footer-grid">
      <div class="footer-left">{langs_html}</div>
      <div class="footer-right">{soft_html}</div>
    </div>
  </section>
</body>
</html>
"""
    html_path.write_text(doc_html, encoding="utf-8")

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
        pix = page.get_pixmap(dpi=160)
        out_img = CV_DIR / f"preview_{tag}_page_{idx}.png"
        pix.save(str(out_img))

    with pdfplumber.open(str(pdf_path)) as pdf:
        full_text = "\n".join(page.extract_text() or "" for page in pdf.pages)
        total_chars = len(full_text)

    leaks = [
        kw for kw in ("thesis", "bangladesh stock market", "structural instability", "hidden markov", "lightgbm", "lstm", "shap")
        if kw in full_text.lower()
    ]
    if leaks:
        raise RuntimeError(f"IP LEAK DETECTED IN CV ({tag}): {leaks}")

    print(
        f"[{tag.upper()}] Pages: {len(doc)} | Clickable links: {link_count} | ATS chars: {total_chars}"
    )
    if len(doc) != 1:
        raise RuntimeError(f"[{tag.upper()}] Expected 1 page, got {len(doc)} pages!")


def main():
    for old_png in CV_DIR.glob("preview_*_page_*.png"):
        try:
            old_png.unlink()
        except OSError:
            pass

    cropped = None
    for v in VARIANTS:
        data_path: Path = v["data_path"]
        data = json.loads(data_path.read_text(encoding="utf-8"))
        if v["with_photo"] and cropped is None:
            photo_src = ROOT / data["photo_path"]
            if not photo_src.exists():
                print(f"Photo missing: {photo_src}", file=sys.stderr)
                sys.exit(1)
            cropped = prepare_photo(photo_src, CROPPED_PHOTO)

        v["docx_out"].parent.mkdir(parents=True, exist_ok=True)

        docx_ok = True
        try:
            build_docx(data, cropped, v["with_photo"], v["docx_out"])
        except PermissionError:
            docx_ok = False
            print(
                f"[{v['label'].upper()}] WARNING: {v['docx_out'].name} is open in Word — close it to overwrite DOCX."
            )

        pdf_ok = True
        try:
            build_html_and_pdf(data, cropped, v["with_photo"], v["html_out"], v["pdf_out"])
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
