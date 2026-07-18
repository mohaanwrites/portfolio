# Portfolio

Personal single-page portfolio built with React + Vite.

**Data-driven**: All content lives in `src/data/resume.json`. Edit the JSON → run build → site updates.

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

1. Edit `src/data/resume.json`
2. `npm run dev` to preview locally
3. Commit + push to `main`
4. GitHub Actions will build and deploy automatically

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
src/
├── data/resume.json     ← Edit this
├── components/
├── types/
├── App.tsx
└── ...
```

Built with passion.
