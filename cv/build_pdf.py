"""Render the same CONTENT as the docx to a print-ready PDF via headless Chrome.

Docx stays the primary ATS file; this PDF mirrors its text and section order.
Run: uv run python build_pdf.py
"""
import html
import os
import shutil
import subprocess
import sys

from build_cv import CONTENT, ORDER

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, "_work")
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

CSS = """
@page { size: A4; margin: 10mm 11mm; }
* { box-sizing: border-box; }
body { font-family: Calibri, Carlito, Arial, sans-serif; font-size: 10pt; line-height: 1.14; color: #111; margin: 0; }
h1 { font-size: 18pt; margin: 0 0 1pt; letter-spacing: .2pt; }
.headline { font-weight: 700; color: #1F3A5F; margin: 0 0 1pt; font-size: 11pt; }
.contact { font-size: 8.4pt; color: #333; margin: 0 0 4pt; }
h2 { font-size: 10pt; text-transform: uppercase; color: #1F3A5F; border-bottom: 1px solid #1F3A5F; padding-bottom: 1pt; margin: 5pt 0 2pt; }
p { margin: 0 0 2pt; }
.role { font-weight: 700; font-size: 10.5pt; margin: 4pt 0 0; }
.dates { font-style: italic; font-size: 9pt; margin: 0 0 1pt; }
.group { font-weight: 700; font-style: italic; font-size: 9.5pt; color: #334455; margin: 2pt 0 1pt; }
ul { margin: 0 0 1pt; padding-left: 12pt; }
li { margin: 0 0 1pt; }
.degree { font-weight: 700; margin: 1pt 0 0; }
.school { font-size: 9.5pt; margin: 0 0 1pt; }
.skill { margin: 0 0 1pt; }
.skill b { color: #111; }
"""


def esc(value):
    return html.escape(str(value))


def render(lang):
    c = CONTENT[lang]
    h = c["h"]
    out = [f"<h1>{esc(c['name'])}</h1>",
           f"<p class='headline'>{esc(c['headline'])}</p>",
           f"<p class='contact'>{esc(c['contact'])}</p>"]
    for key in ORDER:
        if key not in c or not c[key]:
            continue
        out.append(f"<h2>{esc(h[key])}</h2>")
        if key == "summary":
            out.append(f"<p>{esc(c['summary'])}</p>")
        elif key == "experience":
            for job in c["experience"]:
                out.append(f"<p class='role'>{esc(job['role'])}</p>")
                out.append(f"<p class='dates'>{esc(job['dates'])}</p>")
                if "groups" in job:
                    for label, bullets in job["groups"]:
                        out.append(f"<p class='group'>{esc(label)}</p><ul>")
                        out.extend(f"<li>{esc(b)}</li>" for b in bullets)
                        out.append("</ul>")
                else:
                    out.append("<ul>")
                    out.extend(f"<li>{esc(b)}</li>" for b in job["bullets"])
                    out.append("</ul>")
        elif key == "education":
            for degree, school, dates in c["education"]:
                suffix = f" &nbsp;|&nbsp; <i>{esc(dates)}</i>" if dates else ""
                out.append(f"<p class='degree'>{esc(degree)}{suffix}</p>")
                out.append(f"<p class='school'>{esc(school)}</p>")
        elif key == "certifications":
            out.append("<ul>")
            out.extend(f"<li>{esc(item)}</li>" for item in c["certifications"])
            out.append("</ul>")
        elif key == "skills":
            for label, items in c["skills"]:
                out.append(f"<p class='skill'><b>{esc(label)}:</b> {esc(items)}</p>")
        elif key == "languages":
            out.append(f"<p>{esc('  |  '.join(c['languages']))}</p>")
        elif key == "interests":
            out.append(f"<p>{esc(c['interests'])}</p>")
    body = "\n".join(out)
    return f"<!doctype html><html lang='{lang}'><head><meta charset='utf-8'><style>{CSS}</style></head><body>{body}</body></html>"


def main():
    if not os.path.exists(CHROME):
        print("Chrome not found at", CHROME)
        return 1
    os.makedirs(WORK, exist_ok=True)
    for lang in ("en", "fr"):
        html_path = os.path.join(WORK, f"cv_{lang}.html")
        with open(html_path, "w", encoding="utf-8") as fh:
            fh.write(render(lang))
        pdf_path = os.path.join(HERE, CONTENT[lang]["file"] + ".pdf")
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
             f"--print-to-pdf={pdf_path}", f"file:///{html_path.replace(os.sep, '/')}"],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        print(pdf_path, os.path.getsize(pdf_path), "bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
