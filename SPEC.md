# Study guide spec

Each guide is one self-contained offline HTML file per course. It uses plain HTML, CSS and vanilla JS, with no CDNs. It must be readable in both light and dark mode, and printable.

## UI (template.html, shared by every course)

### Top bar
- **Page checkboxes:** Three checkboxes: **Problems**, **Concepts**, **Equation Sheet**. Each one is independent, so any combination works (all three, any two, or one).
- **Layout of open pages:** The checked pages sit side by side in columns, ordered Concepts | Problems | Equation Sheet, and share the width evenly. A single checked page takes the full width.
- **Course title:** Shown on the top bar.
- **Look:** Lecture-notes style: serif lecture-notes sections, a sticky left contents nav (problem topics, then concepts grouped by `group`, then the sheet) that the ☰ button hides, a page-width slider and a Dark/Light button.
- **Saved state:** Page toggles, opened hints, theme, width and the timer are saved in localStorage, with every read and write wrapped in try/catch, so a refresh keeps them.

### Timer (bottom-left floating widget)
- **Controls:** The student enters minutes, and there are start, pause and reset buttons. It counts down and shows the time left.
- **At zero:** A clear visual alert, with an optional beep that I can switch on or off.
- **Persistence:** It stays visible and keeps running when pages are toggled. Its purpose is to mimic test conditions, for example "2 problems in 25 minutes".

### Problems page
- **Order:** Problems are grouped by topic, in course order. Within each topic they're sorted easiest to hardest. Each shows a difficulty tag from 1 to 5.
- **Hints and solution (when `locking` is true):**
  - All three tiers start **closed**.
  - Hint 1 needs a deliberate click to open, and nothing is shown by default.
  - After Hint 1 is open, an **"I'm still stuck"** button appears on the right of the problem.
  - The first press unlocks and opens Hint 2. The second press unlocks and opens the Solution.
  - Locked tiers show a lock icon and can't be opened directly.
- **When `locking` is false (useful for concepts-first courses):** All tiers just open on a click.
- **Each problem also has:**
  - a source label (for example "PA3 Q2" or "Tutorial 4 Q1")
  - a "Concept" link that jumps to its concept section on the Concepts page and reveals nothing about the solution
  - a reset button
- **Solution label:** A solution marked `generated` shows a small "generated, verified" badge.

### Concepts page
- **Navigation:** A collapsible table of contents, plus a search box. The search covers titles and body text, highlights matches, and has next and previous buttons to step through hits.
- **Sections:** Each concept is its own anchored section with its source list at the bottom.
- **Math:** Write LaTeX: `$...$` inline, `$$...$$` display (`\tag{}` works). KaTeX (vendored in `vendor/`, inlined by build.py) renders it to MathML offline. Diagrams stay inline SVG or `<figure><img>`.
- **Content classes**: `.goals`, `.def`, `.prin`, `.rem`, `.err` (solution manual check), `.box`, `.math`, `.step` with `<b>Step N. Name.</b>`, `.ans` (boxed final answer), `.exq`, `table.t` inside `.tw`, `figure`/`figcaption`.

### Equation Sheet page
- `mode: "embed"`: the course PDF is shown in a viewer that fills the column.
- `mode: "generated"`: the HTML sheet, with print CSS sized to the allowed sheet count (for example, 2 double-sided sheets means 4 printed sides).
- `mode: "none"`: a one-line note explaining why (for example, "Closed book, no sheet allowed").

### Click-test list (run in a real browser)
Test each of these in turn:
1. Every checkbox combination: 1, 2 and 3 pages open.
2. Hint 1 is closed until clicked.
3. "I'm still stuck" appears only after Hint 1 is open, and unlocks Hint 2 and then the Solution in that order.
4. Locked tiers can't be opened directly.
5. A refresh keeps the toggles and the opened hints.
6. Reset clears one problem.
7. The timer starts, pauses and resets, alerts at zero, and survives page toggles.
8. Search finds a word inside a concept body and steps through the hits.
9. The Concept link jumps to the right section.
10. The equation sheet shows for the course's mode.
11. Print preview of a generated sheet fits the allowed number of sides.

## Data schema

### checklist.json
```json
{ "course": "DYN201",
  "topics": [ { "id": "ch16-instant-centre", "title": "Instant centre of zero velocity", "source": "Lecture 9 slides, p.4-11" } ] }
```

### content.json
```json
{ "course": "DYN201",
  "title": "DYN201 Engineering Dynamics: Final Exam Guide",
  "locking": true,
  "difficulty_scale": "1 single concept, few steps ... 5 multi-concept or 3D",
  "equation_sheet": { "mode": "embed", "file": "equation-sheet.pdf", "html": "", "note": "" },
  "concepts": [
    { "id": "c-instant-centre", "title": "Instant centre", "group": "Part 2 · Planar kinematics", "topic_ids": ["ch16-instant-centre"],
      "body_html": "<p>...</p>", "sources": ["Lecture 9 slides p.4-11"] } ],
  "problems": [
    { "id": "pa5-q2", "topic": "Planar kinematics", "concept_id": "c-instant-centre",
      "difficulty": 3, "difficulty_reason": "two linked bodies, one IC each",
      "source": "PA5 Q2", "statement_html": "<p>...</p>",
      "hint1": "...", "hint2": "...", "solution": "...",
      "solution_source": "PA5 solutions p.3", "verified": true } ]
}
```
- **`solution_source`:** Use the solution manual reference, or `"generated"`. A generated solution needs `"verified": true`, and gets that only after it's been recomputed independently.
- **`equation_sheet.sides`:** For `generated` mode, the number of printed sides allowed (for example 4 for two double-sided sheets).
- **`equation_sheet.file`:** A path inside `courses/<CODE>/`. Required when `mode` is `"embed"`.
- **`group`:** Optional nav heading for a run of concepts.
- **`topic`:** Must name a topic group. Problems are listed in the order of their first appearance.

## Content rules
- **Concepts cover everything taught.** Work in lecture order. Skip nothing unless it truly repeats an earlier section, and in that case link to the earlier section instead. Every checklist topic id must be covered by at least one concept.
- **Each concept includes:**
  - a definition, plus the derivation at the depth it was taught
  - assumptions, and when the method applies and when it doesn't
  - sign conventions
  - common mistakes
  - a worked mini-example
- **Diagram procedures:** For every diagram type the course uses, give a step-by-step drawing procedure with an inline SVG example. Examples:
  - free body and kinetic diagrams, such as a drum rotating about a fixed axis
  - impulse-momentum diagrams, such as a bullet striking a pivoted lever
  - shear force and bending moment diagrams
  - phasor diagrams and Bode sketches
- **Problems** are real PA problems first, then past test questions. Generated practice problems only fill topics that have no real problems, and they're labelled as generated.
- **Hint 1 gives the approach only:** the method, the diagram to draw, and what to define. No equations filled in and no numbers.
- **Hint 2 gives the governing equations and the step-by-step breakdown,** without the final answer.
- **Generated equation sheets read like an engineering reference, not a high-school summary:**
  - grouped by topic in a dense multi-column layout
  - a symbols and units table
  - sign conventions
  - validity conditions next to each equation
  - key diagrams
  - constants and conversions
  - a short "traps" list
  - every equation taken from the slides or textbook and verified

## Course-type adjustments
Put anything specific to one course (exam format, allowed aids, special sections) in `courses/<CODE>/notes.md` and read it before Phase 1. Patterns that have worked:
- **Own note sheet allowed:** `generated`, with `sides` set to the printed sides allowed (two double-sided sheets = 4).
- **Formula sheet provided in the exam:** `embed` it if it's posted, otherwise `none` with a note.
- **Closed book, no sheet:** `none`. If a sheet is embedded only as a study reference, add a `.rem` warning at the top of the first concept, since the template shows the note only in `none` mode.
- **Multiple-choice or cumulative finals (e.g. DEs and series):** add a "which method or test is this?" Quick-ID concept first, plus short Quick-ID problems. Their hints ask questions and never name the method.
- **Statistics / experiment-design courses:** set `"locking": false`, teach concepts first, and lead with a decision-table concept (what data and question you have, which method, under which conditions). Every solution states its conclusion in a sentence. Show independent-sample data sorted smallest to largest; keep paired and x-y data in order with a "Not sorted" note.
- **Courses with heavy notation:** start with a "Symbols and variables" concept listing every symbol on the formula sheet with its meaning and units.
