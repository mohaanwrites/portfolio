# Portfolio

Personal site of [Mohaan Balakrishnan](https://mohaanbalakrishnan.dev), a Technical Engineering Manager based in Chennai.

Live: **https://mohaanbalakrishnan.dev**

The homepage is a single-page resume.

**Data-driven.** Resume content lives in `src/data/resume.json`. Edit the JSON, build, and the site updates.

## Tech

- React 18 + TypeScript + Vite 6
- Tailwind CSS 3
- Framer Motion (section entrance animations)
- Lucide icons
- Section hashes on the homepage (`/#experience`)
- Light / dark theme (saved in `localStorage`, falls back to system preference)
- Bottom navigation with scrollspy
- Command palette (`⌘K` / `Ctrl+K` or press `/`)
- Vitest + Testing Library
- GitHub Actions → GitHub Pages

Empty resume sections are omitted from nav, the palette, and the page.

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

- Writes unique HTML for `/` (title, description, canonical, Open Graph, JSON-LD, and a content snapshot in `#root`)
- Writes `sitemap.xml`, `robots.txt`, and `404.html` (SPA fallback)
- Writes `dist/CNAME` when `VITE_CNAME` is set

Vite uses `base: '/'`. The canonical site is the custom domain at the root: `https://mohaanbalakrishnan.dev`.

Push to `master` (or run the workflow manually). GitHub Actions builds and deploys automatically.

## Routes

| URL | View |
| --- | --- |
| `/` or `/#about` | Portfolio, optionally scrolled to that section |
| `/#experience`, `/#education`, `/#skills`, `/#projects`, `/#certifications`, `/#contact` | Same, if that section has data |

The homepage updates `document.title`, the meta description, canonical URL, Open Graph tags, and JSON-LD.

## SEO

Search engines and social crawlers get real HTML for the homepage:

- The homepage is prerendered to static HTML at build time
- `public/og-image.png` (1200×630) is used for Open Graph / Twitter cards
- JSON-LD describes a `Person` + `WebSite` + `ProfilePage`
- `rel="me"` on GitHub and LinkedIn
- Submit `https://mohaanbalakrishnan.dev/sitemap.xml` in [Google Search Console](https://search.google.com/search-console) after the first deploy of these tags

Regenerate the share card after a name or title change:

```bash
powershell -File scripts/generate-seo-images.ps1
```

## Updating content

1. Edit `src/data/resume.json`
2. `npm run dev` to preview locally
3. Commit + push to `master`
4. GitHub Actions will build and deploy automatically

Sections render only when they have data. An empty `certifications` array (or missing contact details) hides that block and its nav item.

`meta.lastUpdated` is shown in the footer.

## Theme

The header toggle switches light and dark. The choice is stored as `theme` in `localStorage`. If nothing is stored, the site follows `prefers-color-scheme`.

## Keyboard shortcuts

- `⌘K` or `Ctrl + K` → Open / close command palette
- `/` (when not typing) → Open command palette
- Arrow keys + Enter inside palette
- `Esc` to close

The palette lists resume sections.

## CI/CD

See `.github/workflows/deploy.yml`.

- Triggers: push to `master`, or **workflow_dispatch**
- `npm ci` → `npm run build` (Node 20)
- Uploads `dist/` and deploys with `actions/deploy-pages`

## GitHub Pages modes

### 1) Without custom domain

The GitHub project URL (`mohaanwrites.github.io/portfolio`) is not the canonical host. Prefer the custom domain below.

### 2) With custom domain

- In GitHub repo settings, set Pages custom domain to `mohaanbalakrishnan.dev`
- Add repository variable `VITE_CNAME=mohaanbalakrishnan.dev`
- The build writes `dist/CNAME` automatically
- Configure DNS to point to GitHub Pages

## Structure

```text
public/
├── og-image.png            ← Open Graph / Twitter card
├── apple-touch-icon.png
└── favicon.svg
src/
├── App.tsx                 ← Layout, theme, palette
├── main.tsx
├── data/
│   └── resume.json         ← Resume
├── lib/
│   └── seo.ts              ← Titles, descriptions, JSON-LD
├── components/
│   ├── Header.tsx
│   ├── Hero.tsx
│   ├── BottomNav.tsx
│   ├── CommandPalette.tsx
│   └── …                   ← Resume sections
├── types/
└── test/
scripts/postbuild.mjs       ← Prerender, sitemap, robots, CNAME
.github/workflows/deploy.yml
```

Built with passion.
