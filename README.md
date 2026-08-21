# Portfolio

Personal site of [Mohaan Balakrishnan](https://mohaanbalakrishnan.dev), a Software Engineering Manager based in Chennai.

Live: **https://mohaanbalakrishnan.dev**

The homepage is a single-page resume. Notes and quotes are separate URLs so they can be indexed and shared.

**Data-driven.** Resume content lives in `src/data/resume.json`. Quotes live in `src/data/quotes.json`. Notes are markdown files in `content/notes/` — add a file, build, and it publishes.

## Tech

- React 18 + TypeScript + Vite 6
- Tailwind CSS 3 with `@tailwindcss/typography`
- Framer Motion (section entrance animations)
- Lucide icons
- [marked](https://github.com/markedjs/marked) for note markdown
- Path routes for writing (`/notes`, `/notes/slug`, `/quotes`); section hashes on the homepage (`/#experience`)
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

That runs `tsc -b`, Vite, then `scripts/postbuild.mjs`. The postbuild step:

- Writes unique HTML for `/`, `/notes`, `/notes/<slug>`, and `/quotes` (title, description, canonical, Open Graph, JSON-LD, and a content snapshot in `#root`)
- Writes `sitemap.xml`, `robots.txt`, and `404.html` (SPA fallback)
- Writes `dist/CNAME` when `VITE_CNAME` is set

Vite uses `base: '/'` so nested routes can load `/assets`. The canonical site is the custom domain at the root: `https://mohaanbalakrishnan.dev`.

Push to `master` (or run the workflow manually). GitHub Actions builds and deploys automatically.

## Routes

| URL | View |
| --- | --- |
| `/` or `/#about` | Portfolio, optionally scrolled to that section |
| `/#experience`, `/#education`, `/#skills`, `/#projects`, `/#certifications`, `/#contact` | Same, if that section has data |
| `/notes` | Notes index |
| `/notes/guardrails-before-speed` | A single note (filename without `.md`) |
| `/quotes` | Favourite quotes |

Old hash links (`/#notes`, `/#quotes`) still work and are rewritten to the path form.

Each view updates `document.title`, the meta description, canonical URL, Open Graph tags, and JSON-LD.

## SEO

Search engines and social crawlers get real URLs, not hash fragments:

- Homepage, notes, and quotes are prerendered to static HTML at build time
- `public/og-image.png` (1200×630) is used for Open Graph / Twitter cards
- JSON-LD describes a `Person` + `WebSite` + `ProfilePage` on the home page, `CollectionPage` on indexes, and `BlogPosting` on notes
- `rel="me"` on GitHub and LinkedIn
- Submit `https://mohaanbalakrishnan.dev/sitemap.xml` in [Google Search Console](https://search.google.com/search-console) after the first deploy of these routes

Regenerate the share card after a name or title change:

```bash
powershell -File scripts/generate-seo-images.ps1
```

## Updating content

### Resume

1. Edit `src/data/resume.json`
2. `npm run dev` to preview locally
3. Commit + push to `master`
4. GitHub Actions will build and deploy automatically

Sections render only when they have data. An empty `certifications` array (or missing contact details) hides that block and its nav item.

`meta.lastUpdated` is shown in the footer.

### Quotes

Edit `src/data/quotes.json` (same commit-and-deploy loop as the resume). The `/quotes` page renders the full array, in file order:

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

Add a markdown file under `content/notes/`. The filename is the slug (`guardrails-before-speed.md` → `/notes/guardrails-before-speed`).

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
- No React or JSON edits are needed to publish a new note. The sitemap and prerendered HTML pick it up on the next build.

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

Nested routes need `base: '/'`, so the GitHub project URL (`mohaanwrites.github.io/portfolio`) is not the canonical host. Prefer the custom domain below.

### 2) With custom domain

- In GitHub repo settings, set Pages custom domain to `mohaanbalakrishnan.dev`
- Add repository variable `VITE_CNAME=mohaanbalakrishnan.dev`
- The build writes `dist/CNAME` automatically
- Configure DNS to point to GitHub Pages

## Structure

```text
content/notes/              ← New note = new .md file
public/
├── og-image.png            ← Open Graph / Twitter card
├── apple-touch-icon.png
└── favicon.svg
src/
├── App.tsx                 ← Layout, routes, theme, palette
├── main.tsx
├── data/
│   ├── resume.json         ← Resume
│   └── quotes.json         ← Favourite quotes
├── lib/
│   ├── hashView.ts         ← Path + hash routing
│   ├── seo.ts              ← Titles, descriptions, JSON-LD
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
scripts/postbuild.mjs       ← Prerender, sitemap, robots, CNAME
.github/workflows/deploy.yml
```

Built with passion.
