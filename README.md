# Study guide harness

Builds a single-file, offline HTML final-exam study guide for a university course, from the course's own lecture slides, problem sets and solutions. It's designed to be driven by [Claude Code](https://claude.com/claude-code): you add the course material, paste one prompt, and the agent writes, checks, audits and builds the guide.

Each guide has three pages that can be shown side by side:
- **Problems:** real course problems grouped by topic, easiest to hardest, each with Hint 1 → Hint 2 → Solution unlocked by "I'm still stuck", a difficulty tag and a link to its concept.
- **Concepts:** everything taught, in lecture order, with LaTeX math, diagrams, worked examples and full-text search.
- **Equation sheet:** the course's PDF sheet embedded, a generated printable sheet, or a note when no sheet is allowed.

Plus a test timer, light/dark mode, and progress saved in the browser. The output is one `.html` file with no network access needed (KaTeX is inlined).

## Future plans
The plan is one site that holds every course's guide, with search across courses from a main menu, and trusted collaborators adding their own guides. It isn't built yet; see [ROADMAP.md](ROADMAP.md).

## Requirements
- Python 3.8+ (standard library only)
- For the click test: Node.js with Playwright and Chromium (`npm i playwright && npx playwright install chromium`)
- Claude Code, for writing a new course's content

## Try it
```bash
python3 check.py _sample
```
```bash
python3 build.py _sample
```
Open `dist/_sample.html` in a browser. To run the automated click test:
```bash
node clicktest.js "$PWD/dist/_sample.html" /tmp/shots
```

## Make a guide for a new course
1. Create `courses/<CODE>/source/` and put the course material in it: outline, lecture slides, problem sets, solutions, past tests, formula sheet. This folder is gitignored.
2. Optionally write `courses/<CODE>/notes.md` with the exam format, allowed aids and anything special (see "Course-type adjustments" in SPEC.md).
3. Open Claude Code in this folder, fill in the blanks in [PROMPT.md](PROMPT.md) and paste it.
4. The agent runs the five phases in [CLAUDE.md](CLAUDE.md): gather → content → `check.py` → independent audit → build and click test. The guide lands in `dist/<CODE>.html`.

## Layout
| Path | What it is |
|---|---|
| `template.html` | The shared UI shell (locked; content comes only from the JSON) |
| `build.py` | Inlines `content.json`, KaTeX and any sheet PDF into `dist/<CODE>.html` |
| `check.py` | Structure and coverage gate; must print PASS before a build |
| `clicktest.js` | Playwright click test of every UI behaviour |
| `SPEC.md` | UI spec, `content.json` schema and content rules |
| `CLAUDE.md` | The agent's workflow (phases 1 to 5) |
| `HANDOFF.md` | Locked decisions, lessons learned, and a per-course run log |
| `PROMPT.md` | The prompt to start a new course |
| `ROADMAP.md` | Planned: one searchable site for all courses |
| `ROADMAP.md` | Planned ideas (one searchable site for all courses) |
| `courses/_sample/` | Minimal example course |
| `vendor/` | KaTeX 0.16.11 (MIT, see `vendor/KATEX-LICENSE`) |

## Copyright and privacy
Course material belongs to its authors. Keep it in `courses/<CODE>/source/` (gitignored), and don't publish built guides: they embed problem figures and solution pages and are for personal study. The `.gitignore` keeps `dist/` and everything under `courses/` except `_sample/` out of the repository.
