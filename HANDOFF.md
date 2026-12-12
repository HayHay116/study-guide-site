# Handoff log

Read this before every run. **Locked decisions** and **Lessons learned** apply to every course and override SPEC.md. Add a new log entry at the bottom after each course, and never rewrite earlier entries.

## Locked decisions
- The template is locked. A change needs the user's approval, then `rebuild all`.
- Practice problems are real course problems (problem sets, tutorials, past tests). Generated problems only fill topics with no real problem, and are labelled generated.
- Where a solution manual exists, solutions show the exact manual pages (scans embedded as images), not retyped solutions. Where a manual answer is wrong, a `.err` "Solution manual check" note under the scan explains the error, gives the correct answer and adds "(manual answer corrected; re-derived and checked)". Problems with no manual get generated solutions (`solution_source: "generated"`), verified a second way and listed in audit.md.
- Math is LaTeX rendered by the inlined KaTeX. Content fills the column by default; the width slider can narrow it.

## Lessons learned (apply to every course)

**Reading sources**
- Read every statement from a page render, not only from `pdftotext`, whenever it contains a fraction or exponent. `pdftotext` drops small fractions.
- For Word sources, read the docx XML (including `m:t` equation text and text boxes) and media, not only a PDF render. Answer keys are often equation objects that don't show in a render.
- Copy problem statements in full, including distractor data and N.B. notes. Never add a question the source does not ask.
- Every drop/omission reason in test-map.md must be checked against the source file.

**Solutions and difficulty**
- When the question names a method ("using loop analysis", "Thévenin", "phasor diagram"), the solution must use it.
- Write a course difficulty scale that names concrete features (for example "dependent source = 4", "any limit or slip check = 4", "full 3D = 5"), and rate every problem against it literally.
- Every "plot / draw / sketch" part gets an SVG in its solution. Bode problems need magnitude and phase.
- Quick-ID hints ask questions; they never name the method or test.

**Problems page formatting**
- Equations on their own line in LaTeX: a lead sentence, then one displayed equation per part; piecewise functions as `cases`, systems as `aligned`, conditions stacked under the equation; (a)/(b)/(c) parts on separate lines.
- Data sets go in tables. Show independent-sample data sorted smallest to largest; keep paired and x-y data in order with a "Not sorted: ..." note.

**Concepts page readability**
- Never hide several ideas in one long paragraph. Use labelled bullets (bold term, one idea) or numbered steps.
- A concept reads: **Use it when** (plain bold) → numbered method steps → one displayed equation per line → `.prin` box (why it works, one bullet per idea) → worked example as numbered steps → assumptions / signs / mistakes as bullets.
- Lookup material goes in tables (measures, root types, series tests, standard cases).
- Break basic and early topics down step by step; define every symbol before it's used.
- After writing, simulate a student reading the rendered page (screenshots at 900 and 1100 px) and fix anything confusing or out of order.

**Diagrams**
- Every diagram type the course uses gets a step list plus an inline SVG in a concept. SVGs use `currentColor` so they read in both themes.
- Screenshot every SVG in light and dark mode after the last change and check arrow senses against the text.

**Template and rendering**
- Box labels are fixed: `.def` "Definition.", `.prin` "Principle.", `.rem` "Remark." (general warnings), `.err` "Solution manual check." (manual corrections only). Don't add a second label inside a box.
- Display math: `<div class="math">$$…$$</div>`. Escape `<` as `&lt;` inside math.
- The two-page view gives a column of about 377 px. Stack wide displays with `aligned`/`gathered` and check for 0 overflow at 800 and 1100 px with every solution open.
- With `locking: true`, open a solution in Playwright via Hint 1, then `.stuck` twice.
- Headless Chromium has no PDF viewer: for `embed` mode, check that the base64 in the built file matches the PDF byte for byte, and look at it in a real browser.
- For `generated` sheets, check print fit with Playwright `page.pdf()` while `body.print-sheet` is set, and count pages against `sides`.

**Authoring scripts (Python)**
- Always use raw strings for LaTeX: in a normal string `\b`, `\f`, `\t` become control characters.
- In `f`/`rf` strings that hold LaTeX, double every brace, then scan content.json for stray 8+ digit numbers.
- Watch for duplicate keys in override dicts; they silently drop entries.

## Log entry template
```
### <CODE>: <date>
- Checklist topics: N | Concepts: N | Problems: N (real N, generated N)
- check.py: PASS | Audit: PASS after N rounds
- Went well:
- Broke / was weak:
- Carry forward (apply to the next course):
- Missing sources / unverified items:
```

## Log
