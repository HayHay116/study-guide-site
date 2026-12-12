# Final exam study guide harness

This folder builds one offline HTML study guide per course. Before doing anything, read **SPEC.md** (what to build), **HANDOFF.md** (locked decisions and lessons from earlier runs) and, if it exists, `courses/<CODE>/notes.md` (course-specific requirements). HANDOFF.md overrides SPEC.md where they conflict, and the user's messages override both.

## Files
- `template.html`: the shared UI shell. It's locked: per-course runs never edit it.
- `build.py`: puts a course's `content.json` (plus the equation sheet PDF, if there is one) into the single file `dist/<CODE>.html`.
- `vendor/katex.min.js`: KaTeX 0.16.11 (MIT), inlined into every guide by `build.py` so LaTeX renders offline.
- `check.py`: the structure and coverage gate. It must pass before a build.
- `clicktest.js`: the browser click test (Playwright + Chromium).
- `courses/<CODE>/`
  - `source/`: the course material (outline, slides, problem sets, solutions, past tests, formula sheet). Gitignored: never commit it.
  - `notes.md` (optional): exam format, allowed aids, special sections
  - `test-map.md`, `checklist.json`, `content.json`, `audit.md`
  - the equation sheet PDF, if there is one
- `courses/_sample/`: a tiny example of both JSON files, used to test the template.
- `HANDOFF.md`: locked decisions, lessons learned and a running log. Append to the log, never rewrite past entries.

## Commands
- `build <CODE>`: run Phases 1 to 5 for that course.
- `rebuild all`: `python3 build.py --all`. Use this after any approved template change.

## Phase 1: gather (per course)
1. Use the course material in `courses/<CODE>/source/` first. If the user has an LMS connector (for example Brightspace), pull the outline, every lecture deck and set of notes, the problem sets and their solutions, past tests and any posted equation sheet.
2. From the outline, read: the final format, the allowed aids (provided sheet, own sheet and how many sides, or none) and the topic list.
3. Write `checklist.json` **from the sources, before writing any content**. Add one entry per topic or subtopic actually taught. Where the slides are finer than the outline, follow the slides. Each entry needs an `id`, a `title` and a `source` (deck plus slide or page).
4. Write `test-map.md`: topic, where it appears (lectures, problem sets, tests), likely exam weight, and the user's weak spots if they gave any.
5. Tell the user the checklist count and the top-level topics, then keep going.

## Phase 2: content
Write `content.json` following the schema and content rules in SPEC.md. Every concept and every problem must cite a source. Never invent a problem, a solution or an equation. Anything you generate yourself (a solution with no manual answer, or an equation sheet) must be marked `generated` and checked by recomputing it or deriving it a second way before `verified` is set to true. Keep authoring scripts outside the harness (or in a gitignored folder); `content.json` is the deliverable.

## Phase 3: check
Run `python3 check.py <CODE>` and fix issues until it prints PASS. Never edit `check.py` to make a course pass. If a rule seems wrong, ask the user.

## Phase 4: independent audit
Spawn a **separate subagent** that has not seen your Phase 2 work. Give it only these: `source/`, `checklist.json`, `content.json`, SPEC.md, HANDOFF.md and the `content.json` of the most recently finished course, if there is one. It writes `audit.md` with a PASS or FAIL line for each of these:
- **Coverage:** It walks every lecture deck slide by slide and lists anything taught that's missing from the checklist or the concepts. A missing topic goes into the checklist and back to Phase 2.
- **Accuracy:** It re-derives every `generated` solution independently and compares the answer. It spot-checks at least 1 in 3 sourced solutions against the manual. It checks every generated equation-sheet entry against the slides or textbook, including units, sign conventions and the validity conditions.
- **Hint leaks:** Hint 1 has no filled-in equations, numbers or answers. Hint 2 has no final answer.
- **Drift:** It compares tone, depth, the difficulty scale and how diagrams are taught against the previous finished course and the locked decisions in HANDOFF.md.

Fix every FAIL, run `check.py` again, then have the auditor re-check only the items that were fixed. Repeat until `audit.md` has no FAIL lines.

## Phase 5: build and hand off
1. Run `python3 build.py <CODE>`, then `node clicktest.js <absolute path to dist/<CODE>.html> <screenshot dir>`. It must print ALL PASS.
2. Append a HANDOFF.md log entry using the template there: what went well, what broke, fixes to carry forward, check and audit results.
3. Tell the user where the file is, the checklist and problem counts, and anything you couldn't verify.

## Rules
- Course material is copyrighted by its authors. It stays in the gitignored `source/` folder, and built guides (which embed problem figures and solution pages) are for the user's personal study only. Never commit, publish or share either.
- Don't copy textbook or slide passages word for word. Restate them in your own words; short definitions are fine.
- If a source is missing (for example, no solution manual), say so in `audit.md` and HANDOFF.md. Don't fill the gap silently.
