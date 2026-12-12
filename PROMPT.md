# Prompt: build a study guide for a new course

Fill in the `<…>` blanks, then paste everything below the line into Claude Code, opened in this folder.

---

Build an offline HTML final-exam study guide for **<COURSE CODE> <Course name>** with this harness.

**Course facts (write "unknown" for anything you don't know):**
- Final exam date: <date>
- Final format: <written / multiple choice / cumulative / chapters covered>
- Allowed aids: <closed book / provided formula sheet / own sheet, N double-sided / unknown>
- Sources: <what's in courses/<CODE>/source/: outline, slides, problem sets, solutions, past tests, formula sheet>
- Solution manuals available for: <list, or "none">
- My weak topics: <list, or "none given">

**Instructions:**
1. Read CLAUDE.md, SPEC.md, HANDOFF.md and `courses/<CODE>/notes.md` (if it exists) before anything else. HANDOFF.md overrides SPEC.md; my messages override both.
2. Run Phases 1 to 5 from CLAUDE.md for `<CODE>`. Apply every locked decision and lesson in HANDOFF.md, and the matching "Course-type adjustments" in SPEC.md.
3. Hard rules:
   - Practice problems are real course problems. Copy statements in full; never invent problems.
   - Every solution without a manual answer is marked `generated` and verified a second way before `verified: true`.
   - Never copy textbook or slide passages word for word.
   - Course material and the built guide are for my personal study. Never commit, publish or share them.
   - Don't edit `template.html` or `check.py`. If something seems to need it, stop and ask me.
4. Done means:
   - `check.py` PASS
   - no FAIL lines in `audit.md`
   - `clicktest.js` ALL PASS with 0 KaTeX errors
   - 0 display overflow at 800 and 1100 px
   - SVGs checked in both themes
   - a HANDOFF.md log entry appended

   Then tell me:
   - where the guide is;
   - the topic, concept and problem counts (real vs generated);
   - every missing source and every manual answer you corrected.
