# Portfolio

Personal site of [Mohaan Balakrishnan](https://mohaanbalakrishnan.dev), a Software Engineering Manager based in Chennai.

Live: **<https://mohaanbalakrishnan.dev>**

The homepage is a single-page resume. Notes and quotes live on hash routes off the homepage.

**Data-driven.** Resume content lives in `src/data/resume.json`. Quotes live in `src/data/quotes.json`. Notes are markdown files in `content/notes/` — add a file, build, and it publishes.

## Tech

- React 18 + TypeScript + Vite 6
- Tailwind CSS 3 with `@tailwindcss/typography`
- Framer Motion (section entrance animations)
- Lucide icons
- [marked](https://github.com/markedjs/marked) for note markdown
- Hash views (`#about`, `#notes`, `#notes/slug`, `#quotes`) — no client router
- Light / dark theme (saved in `localStorage`, falls back to system preference)
- Bottom navigation with scrollspy (portfolio view only)
- Command palette (`⌘K` / `Ctrl+K` or press `/`)
- Vitest + Testing Library
- GitHub Actions → GitHub Pages

Empty resume sections (and empty quotes / notes) are omitted from nav, the palette, and the page.

## Development

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run lint
npx vitest
npm run preview
```

Node 20 is what CI uses.

## Build & Deploy

```bash
npm run build
```

That runs `tsc -b`, Vite, then `scripts/postbuild.mjs` (writes `dist/CNAME` when `VITE_CNAME` is set).

One build works in all of these cases because Vite uses `base: './'` (relative asset paths):

- Local dev and preview
- GitHub Pages project URL: `https://mohaanwrites.github.io/portfolio`
- Custom domain: `https://mohaanbalakrishnan.dev`

Push to `master` (or run the workflow manually). GitHub Actions builds and deploys automatically.

## Hash views

| Hash | View |
| --- | --- |
| `#` or `#about` | Portfolio, scrolled to that section |
| `#experience`, `#education`, `#skills`, `#projects`, `#certifications`, `#contact` | Same, if that section has data |
| `#notes` | Notes index |
| `#notes/guardrails-before-speed` | A single note (filename without `.md`) |
| `#quotes` | Favourite quotes |

The document title updates per view (`Mohaan Balakrishnan • Portfolio`, `Quotes • …`, `Guardrails before speed • …`).

## Updating content

### Resume

1. Edit `src/data/resume.json`
2. `npm run dev` to preview locally
3. Commit + push to `master`
4. GitHub Actions will build and deploy automatically

Sections render only when they have data. An empty `certifications` array (or missing contact details) hides that block and its nav item.

`meta.lastUpdated` is shown in the footer.

### Quotes

Edit `src/data/quotes.json` (same commit-and-deploy loop as the resume). The `#quotes` page renders the full array, in file order:

```json
{
  "quotes": [
    {
      "text": "…",
      "author": "…",
      "source": "optional"
    }
  ]
}
```

An empty `quotes` array hides the header link and palette entry.

### Notes (markdown CMS)

Add a markdown file under `content/notes/`. The filename is the slug (`guardrails-before-speed.md` → `#notes/guardrails-before-speed`).

```markdown
---
title: Guardrails before speed
date: 2026-08-01
excerpt: Optional one-liner. Falls back to the first paragraph.
draft: false
---

Body in markdown.
```

- `title` and `date` (`YYYY-MM-DD`) are required. Invalid files are skipped with a build warning.
- Frontmatter values are single-line (`key: value`).
- Notes are sorted by date, newest first.
- `draft: true` hides the note in production builds; it still shows in `npm run dev`.
- No React or JSON edits are needed to publish a new note.

Notes and quotes are **not** on the homepage. Open them from the header (`Notes`, `Quotes`) or the command palette.

## Theme

The header toggle switches light and dark. The choice is stored as `theme` in `localStorage`. If nothing is stored, the site follows `prefers-color-scheme`.

## Keyboard shortcuts

- `⌘K` or `Ctrl + K` → Open / close command palette
- `/` (when not typing) → Open command palette
- Arrow keys + Enter inside palette
- `Esc` to close

The palette lists resume sections, Notes, Quotes, and individual note titles.

## CI/CD

See `.github/workflows/deploy.yml`.

- Triggers: push to `master`, or **workflow_dispatch**
- `npm ci` → `npm run build` (Node 20)
- Uploads `dist/` and deploys with `actions/deploy-pages`

## GitHub Pages modes

### 1) Without custom domain

- Keep repository variable `VITE_CNAME` unset
- Pages URL stays on `mohaanwrites.github.io/portfolio`

### 2) With custom domain

- In GitHub repo settings, set Pages custom domain to `mohaanbalakrishnan.dev`
- Add repository variable `VITE_CNAME=mohaanbalakrishnan.dev`
- The build writes `dist/CNAME` automatically
- Configure DNS to point to GitHub Pages

## Structure

```text
content/notes/              ← New note = new .md file
src/
├── App.tsx                 ← Layout, hash views, theme, palette
├── main.tsx
├── data/
│   ├── resume.json         ← Resume
│   └── quotes.json         ← Favourite quotes
├── lib/
│   ├── hashView.ts         ← Parse location.hash
│   ├── notes.ts            ← Load + parse markdown notes
│   └── quotes.ts
├── components/
│   ├── Header.tsx
│   ├── Hero.tsx
│   ├── BottomNav.tsx
│   ├── CommandPalette.tsx
│   ├── NotesIndex.tsx
│   ├── NotePost.tsx
│   ├── Quotes.tsx
│   └── …                   ← Resume sections
├── types/
└── test/
scripts/postbuild.mjs       ← Writes dist/CNAME when VITE_CNAME is set
.github/workflows/deploy.yml
```

Built with passion.
