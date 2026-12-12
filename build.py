"""Inline courses/<CODE>/content.json (+ embedded PDF sheet) into dist/<CODE>.html.
Usage: python build.py <CODE>   |   python build.py --all"""
import base64, json, sys
from pathlib import Path
from check import check

ROOT = Path(__file__).parent
PLACEHOLDER = "/*__CONTENT__*/"
KATEX = "/*__KATEX__*/"  # vendor/katex.min.js is inlined here so guides stay offline

def build(code):
    errs = check(code)
    if errs:
        sys.exit(f"{code}: check.py failed ({len(errs)} issues), run python check.py {code}")
    d = ROOT / "courses" / code
    content = json.loads((d / "content.json").read_text(encoding="utf-8"))
    sheet = content["equation_sheet"]
    if sheet["mode"] == "embed":
        pdf = (d / sheet["file"]).read_bytes()
        sheet["data_uri"] = "data:application/pdf;base64," + base64.b64encode(pdf).decode()
    template = (ROOT / "template.html").read_text(encoding="utf-8")
    if template.count(PLACEHOLDER) != 1:
        sys.exit(f"template.html must contain {PLACEHOLDER} exactly once")
    template = template.replace(KATEX, (ROOT / "vendor" / "katex.min.js").read_text(encoding="utf-8"))
    template = template.replace("/*__KATEX_CSS__*/", (ROOT / "vendor" / "katex.min.css").read_text(encoding="utf-8"))
    # escape "</" so content can't close the <script> tag early
    data = json.dumps(content, ensure_ascii=False).replace("</", "<\\/")
    out = ROOT / "dist" / f"{code}.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(template.replace(PLACEHOLDER, data), encoding="utf-8")
    print(f"built {out}")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python build.py <CODE> | --all")
    if sys.argv[1] == "--all":
        for c in sorted(p.name for p in (ROOT / "courses").iterdir() if (p / "content.json").exists()):
            build(c)
    else:
        build(sys.argv[1])
