# Roadmap

Ideas for later. Nothing here is built yet.

## One searchable site for all courses

**Goal:** one site that holds every course's study guide, like a search engine for engineering courses.

**Main menu**
- A search box that finds courses by code or name, for example "ELEC2501" or "circuits".
- Ideally it also searches inside the guides: concepts, equations and problems.
- Opening a course shows its guide (Problems | Concepts | Equation Sheet) as it works today.

**Collaborators**
- Trusted collaborators can make their own guides with this harness (`PROMPT.md` → Phases 1 to 5) and add them to the site.
- A new guide must pass `check.py`, the independent audit and `clicktest.js` before it's added.

**Things to decide before building**
- **Access control:** guides embed course problems, figures and solution-manual pages that belong to their authors. The site should be private, behind sign-in, and limited to trusted collaborators, not a public website.
- **How a guide is added:** pull request to a private content repo, an upload page, or something else; and who reviews it.
- **Storage:** today each guide is one large self-contained HTML file with KaTeX and PDFs inlined. A site would probably keep each course's `content.json` and render it with one shared copy of the template and KaTeX, which also makes cross-course search easier.
- **Search index:** built at publish time from every `content.json` (titles, concept text, problem statements, equations), or a hosted search service.
- **Versioning:** what happens when a guide for the same course is rebuilt or several collaborators make one.
