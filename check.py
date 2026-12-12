"""Structure + coverage gate for a course guide. Usage: python check.py <CODE>
Exits 1 and lists every problem if anything fails. Do not edit to make a course pass."""
import json, sys
from pathlib import Path

def check(code):
    d = Path(__file__).parent / "courses" / code
    errs = []
    try:
        checklist = json.loads((d / "checklist.json").read_text(encoding="utf-8"))
        content = json.loads((d / "content.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        return [f"cannot load JSON: {e}"]

    topics = checklist.get("topics", [])
    if not topics:
        errs.append("checklist.json has no topics")
    for t in topics:
        if not all(t.get(k) for k in ("id", "title", "source")):
            errs.append(f"checklist topic missing id/title/source: {t}")

    if not isinstance(content.get("locking"), bool):
        errs.append("content.locking must be true or false")

    sheet = content.get("equation_sheet", {})
    mode = sheet.get("mode")
    if mode not in ("embed", "generated", "none"):
        errs.append(f"equation_sheet.mode invalid: {mode!r}")
    elif mode == "embed" and not (sheet.get("file") and (d / sheet["file"]).is_file()):
        errs.append(f"equation_sheet embed file not found: {sheet.get('file')!r}")
    elif mode == "generated" and not sheet.get("html"):
        errs.append("equation_sheet generated but html is empty")
    elif mode == "none" and not sheet.get("note"):
        errs.append("equation_sheet none needs a note explaining why")

    concepts = content.get("concepts", [])
    concept_ids = set()
    covered = set()
    for c in concepts:
        cid = c.get("id")
        if not cid or cid in concept_ids:
            errs.append(f"concept id missing or duplicate: {cid!r}")
        concept_ids.add(cid)
        if not c.get("body_html"):
            errs.append(f"concept {cid}: empty body_html")
        if not c.get("sources"):
            errs.append(f"concept {cid}: no sources")
        covered.update(c.get("topic_ids", []))
    topic_ids = {t.get("id") for t in topics}
    for missing in sorted(topic_ids - covered):
        errs.append(f"checklist topic not covered by any concept: {missing}")
    for unknown in sorted(covered - topic_ids):
        errs.append(f"concept references unknown checklist topic: {unknown}")

    problems = content.get("problems", [])
    if not problems:
        errs.append("no problems")
    seen, last_diff = set(), {}
    for p in problems:
        pid = p.get("id")
        if not pid or pid in seen:
            errs.append(f"problem id missing or duplicate: {pid!r}")
        seen.add(pid)
        for k in ("topic", "source", "statement_html", "hint1", "hint2", "solution", "solution_source"):
            if not p.get(k):
                errs.append(f"problem {pid}: empty {k}")
        if p.get("concept_id") not in concept_ids:
            errs.append(f"problem {pid}: concept_id {p.get('concept_id')!r} not found")
        diff = p.get("difficulty")
        if not isinstance(diff, int) or not 1 <= diff <= 5:
            errs.append(f"problem {pid}: difficulty must be int 1-5")
            continue
        if p.get("verified") is not True:
            errs.append(f"problem {pid}: not verified")
        topic = p.get("topic")
        if diff < last_diff.get(topic, 0):
            errs.append(f"problem {pid}: not sorted easiest-to-hardest within topic {topic!r}")
        last_diff[topic] = diff
    return errs

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python check.py <CODE>")
    errs = check(sys.argv[1])
    for e in errs:
        print("FAIL:", e)
    print("PASS" if not errs else f"{len(errs)} issue(s)")
    sys.exit(1 if errs else 0)
