# Portfolio

Personal single-page portfolio built with React + Vite.

**Data-driven**: Resume content lives in `src/data/resume.json`. Quotes live in `src/data/quotes.json`. Notes are markdown files in `content/notes/` — add a file, build, and it publishes.

## Tech

- React 18 + TypeScript + Vite
- Tailwind CSS
- Framer Motion (tasteful section entrance animations)
- Lucide icons
- Bottom navigation bar with scrollspy
- Command palette (`⌘K` / `Ctrl+K` or press `/`)

## Development

```bash
npm install
npm run dev
```

## Build & Deploy

```bash
npm run build
```

This project is configured so a single build works in all of these cases:

- Local dev and preview
- GitHub Pages project URL: `https://mohaan-balakrishnan.github.io/personal`
- Custom domain: `https://mohaanbalakrishnan.dev`

It uses Vite `base: './'`, so asset paths are relative.

## Updating content

### Resume

1. Edit `src/data/resume.json`
2. `npm run dev` to preview locally
3. Commit + push to `main`
4. GitHub Actions will build and deploy automatically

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

An empty `quotes` array hides the header link.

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
- `draft: true` hides the note in production builds; it still shows in `npm run dev`.
- No React or JSON edits are needed to publish a new note.

Notes and quotes are **not** on the homepage. Open them from the header (`Notes`, `Quotes`) or the command palette.

## CI/CD

See `.github/workflows/deploy.yml`.

## GitHub Pages modes

### 1) Without custom domain

- Keep repository variable `VITE_CNAME` unset
- Pages URL stays on `mohaan-balakrishnan.github.io/personal`

### 2) With custom domain

- In GitHub repo settings, set Pages custom domain to `mohaanbalakrishnan.dev`
- Add repository variable `VITE_CNAME=mohaanbalakrishnan.dev`
- The build writes `dist/CNAME` automatically
- Configure DNS to point to GitHub Pages

## Keyboard shortcuts

- `⌘K` or `Ctrl + K` → Open command palette
- `/` (when not typing) → Open command palette
- Arrow keys + Enter inside palette
- `Esc` to close

## Structure

```text
content/notes/           ← New blog post = new .md file
src/
├── data/resume.json     ← Resume
├── data/quotes.json     ← Favourite quotes
├── components/
├── types/
├── App.tsx
└── ...
```

Built with passion.
