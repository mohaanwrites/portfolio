import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { marked } from 'marked'

marked.setOptions({ gfm: true })

const distDir = path.resolve('dist')
const origin = process.env.VITE_CNAME?.trim()
  ? `https://${process.env.VITE_CNAME.trim()}`
  : 'https://mohaanbalakrishnan.dev'

const resume = JSON.parse(await readFile(path.resolve('src/data/resume.json'), 'utf8'))
const quotes = JSON.parse(await readFile(path.resolve('src/data/quotes.json'), 'utf8')).quotes ?? []

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function parseFrontmatter(raw) {
  const text = raw.replace(/^\uFEFF/, '')
  const match = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
  if (!match) {
    return { data: {}, content: text }
  }

  const data = {}
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const colon = trimmed.indexOf(':')
    if (colon <= 0) continue
    const key = trimmed.slice(0, colon).trim()
    let value = trimmed.slice(colon + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1)
    }
    if (key === 'title' || key === 'date' || key === 'excerpt') data[key] = value
    else if (key === 'draft') data.draft = value === 'true' || value === 'yes'
  }

  return { data, content: text.slice(match[0].length) }
}

function excerptFromMarkdown(body) {
  const paragraph = body
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/[*_`]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim(),
    )
    .find((block) => block.length > 0)

  if (!paragraph) return ''
  return paragraph.length > 160 ? `${paragraph.slice(0, 157).trimEnd()}…` : paragraph
}

async function loadNotes() {
  const notesDir = path.resolve('content/notes')
  const files = (await readdir(notesDir)).filter((name) => name.toLowerCase().endsWith('.md'))
  const notes = []

  for (const file of files) {
    const raw = await readFile(path.join(notesDir, file), 'utf8')
    const { data, content } = parseFrontmatter(raw)
    const title = data.title?.trim() ?? ''
    const date = data.date?.trim() ?? ''
    if (!title || !date || data.draft) continue

    notes.push({
      slug: file.replace(/\.md$/i, ''),
      title,
      date,
      excerpt: data.excerpt?.trim() || excerptFromMarkdown(content),
      html: marked.parse(content, { async: false }),
    })
  }

  return notes.sort((a, b) => b.date.localeCompare(a.date))
}

function setMeta(html, attr, key, content) {
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*\\/?>`)
  const tag = `<meta ${attr}="${key}" content="${esc(content)}" />`
  if (re.test(html)) {
    return html.replace(re, tag)
  }
  return html.replace('</head>', `    ${tag}\n  </head>`)
}

function setLink(html, rel, href) {
  const re = new RegExp(`<link rel="${rel}" href="[^"]*"\\s*\\/?>`)
  const tag = `<link rel="${rel}" href="${esc(href)}" />`
  if (re.test(html)) {
    return html.replace(re, tag)
  }
  return html.replace('</head>', `    ${tag}\n  </head>`)
}

function applySeo(html, seo) {
  let next = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`)
  next = setMeta(next, 'name', 'description', seo.description)
  next = setLink(next, 'canonical', seo.url)
  next = setMeta(next, 'property', 'og:title', seo.title)
  next = setMeta(next, 'property', 'og:description', seo.description)
  next = setMeta(next, 'property', 'og:url', seo.url)
  next = setMeta(next, 'property', 'og:type', seo.type)
  next = setMeta(next, 'property', 'og:image:alt', seo.imageAlt)
  next = setMeta(next, 'name', 'twitter:title', seo.title)
  next = setMeta(next, 'name', 'twitter:description', seo.description)
  next = setMeta(next, 'name', 'twitter:image:alt', seo.imageAlt)

  if (seo.publishedTime) {
    next = next.replace(
      /<meta property="og:type" content="article" \/>/,
      `<meta property="og:type" content="article" />\n    <meta property="article:published_time" content="${esc(seo.publishedTime)}" />`,
    )
  }

  next = next.replace(
    /<script type="application\/ld\+json" id="json-ld">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="json-ld">\n${JSON.stringify(seo.jsonLd, null, 2)}\n    </script>`,
  )
  next = next.replace(/<div id="root"><\/div>/, `<div id="root">${seo.snapshot}</div>`)
  return next
}

function personLd() {
  const skills = Object.values(resume.skills ?? {}).flat().filter(Boolean)
  return {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: resume.basics.name,
    jobTitle: resume.basics.title,
    url: origin,
    email: resume.basics.email ? `mailto:${resume.basics.email}` : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: resume.basics.location,
    },
    sameAs: [resume.basics.profiles?.github, resume.basics.profiles?.linkedin, resume.basics.profiles?.twitter].filter(
      Boolean,
    ),
    knowsAbout: skills,
  }
}

function homeSnapshot(notes) {
  const jobs = resume.experience
    .map(
      (item) => `
        <article>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.company)} · ${esc(item.startDate)} — ${esc(item.endDate)}</p>
          <ul>${item.highlights.map((highlight) => `<li>${esc(highlight)}</li>`).join('')}</ul>
        </article>`,
    )
    .join('')

  const projects = resume.projects
    .map(
      (project) => `
        <article>
          <h3>${esc(project.name)}</h3>
          <p>${esc(project.description)}</p>
        </article>`,
    )
    .join('')

  const noteLinks = notes
    .map((note) => `<li><a href="/notes/${esc(note.slug)}">${esc(note.title)}</a></li>`)
    .join('')

  return `
    <header>
      <h1>${esc(resume.basics.name)}</h1>
      <p>${esc(resume.basics.title)} · ${esc(resume.basics.location)}</p>
    </header>
    <section>
      <h2>About</h2>
      <p>${esc(resume.summary)}</p>
    </section>
    <section>
      <h2>Experience</h2>
      ${jobs}
    </section>
    <section>
      <h2>Projects</h2>
      ${projects}
    </section>
    ${
      notes.length
        ? `<nav aria-label="Notes"><h2>Notes</h2><ul>${noteLinks}</ul></nav>`
        : ''
    }
    ${quotes.length ? `<p><a href="/quotes">Quotes</a></p>` : ''}
    <p><a href="mailto:${esc(resume.basics.email)}">${esc(resume.basics.email)}</a></p>
  `
}

function clip(text, max = 160) {
  const compact = String(text).replace(/\s+/g, ' ').trim()
  if (compact.length <= max) return compact
  return `${compact.slice(0, max - 1).trimEnd()}…`
}

async function writePage(relativePath, html) {
  const fullPath = path.join(distDir, relativePath)
  await mkdir(path.dirname(fullPath), { recursive: true })
  await writeFile(fullPath, html, 'utf8')
}

const notes = await loadNotes()
const shell = await readFile(path.join(distDir, 'index.html'), 'utf8')
const name = resume.basics.name
const imageAlt = `${name}, ${resume.basics.title}`
const homeDescription = clip(
  `${name} is a ${resume.basics.title} in ${resume.basics.location}, leading scalable product engineering, design systems, and AI in the SDLC.`,
)

const pages = [
  {
    file: 'index.html',
    title: `${name} — ${resume.basics.title}`,
    description: homeDescription,
    url: `${origin}/`,
    type: 'website',
    imageAlt,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        personLd(),
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          name,
          url: origin,
          description: homeDescription,
          publisher: { '@id': `${origin}/#person` },
        },
        {
          '@type': 'ProfilePage',
          '@id': `${origin}/#profile`,
          url: origin,
          name: `${name} — ${resume.basics.title}`,
          about: { '@id': `${origin}/#person` },
          mainEntity: { '@id': `${origin}/#person` },
        },
      ],
    },
    snapshot: homeSnapshot(notes),
  },
]

if (notes.length) {
  pages.push({
    file: path.join('notes', 'index.html'),
    title: `Notes • ${name}`,
    description: clip(`Notes, essays, and working thoughts from ${name} on engineering, AI in the SDLC, and craft.`),
    url: `${origin}/notes`,
    type: 'website',
    imageAlt,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        personLd(),
        {
          '@type': 'CollectionPage',
          name: `Notes • ${name}`,
          url: `${origin}/notes`,
          hasPart: notes.map((note) => ({
            '@type': 'BlogPosting',
            headline: note.title,
            datePublished: note.date,
            url: `${origin}/notes/${note.slug}`,
          })),
        },
      ],
    },
    snapshot: `
      <h1>Notes</h1>
      <ul>
        ${notes
          .map(
            (note) =>
              `<li><a href="/notes/${esc(note.slug)}"><time datetime="${esc(note.date)}">${esc(note.date)}</time> ${esc(note.title)}</a><p>${esc(note.excerpt)}</p></li>`,
          )
          .join('')}
      </ul>
    `,
  })

  for (const note of notes) {
    pages.push({
      file: path.join('notes', note.slug, 'index.html'),
      title: `${note.title} • ${name}`,
      description: clip(note.excerpt || note.title),
      url: `${origin}/notes/${note.slug}`,
      type: 'article',
      imageAlt: note.title,
      publishedTime: note.date,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          personLd(),
          {
            '@type': 'BlogPosting',
            headline: note.title,
            datePublished: note.date,
            description: clip(note.excerpt || note.title),
            image: `${origin}/og-image.png`,
            author: { '@id': `${origin}/#person` },
            mainEntityOfPage: { '@type': 'WebPage', '@id': `${origin}/notes/${note.slug}` },
            url: `${origin}/notes/${note.slug}`,
          },
        ],
      },
      snapshot: `
        <article>
          <p><a href="/notes">Notes</a></p>
          <h1>${esc(note.title)}</h1>
          <time datetime="${esc(note.date)}">${esc(note.date)}</time>
          <div>${note.html}</div>
        </article>
      `,
    })
  }
}

if (quotes.length) {
  pages.push({
    file: path.join('quotes', 'index.html'),
    title: `Quotes • ${name}`,
    description: clip(`Lines ${name} keeps — ${quotes.length} quotes on systems, design, and craft.`),
    url: `${origin}/quotes`,
    type: 'website',
    imageAlt,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        personLd(),
        {
          '@type': 'CollectionPage',
          name: `Quotes • ${name}`,
          url: `${origin}/quotes`,
          hasPart: quotes.map((quote) => ({
            '@type': 'Quotation',
            text: quote.text,
            creator: quote.author,
          })),
        },
      ],
    },
    snapshot: `
      <h1>Lines I keep</h1>
      <ul>
        ${quotes
          .map(
            (quote) =>
              `<li><blockquote>${esc(quote.text)}</blockquote><p>— ${esc(quote.author)}${quote.source ? `, ${esc(quote.source)}` : ''}</p></li>`,
          )
          .join('')}
      </ul>
    `,
  })
}

for (const page of pages) {
  await writePage(page.file, applySeo(shell, page))
}

await copyFile(path.join(distDir, 'index.html'), path.join(distDir, '404.html'))

const sitemapUrls = pages.map((page) => {
  const lastmod = page.publishedTime ? `<lastmod>${page.publishedTime}</lastmod>` : ''
  return `  <url><loc>${esc(page.url)}</loc>${lastmod}</url>`
})

await writeFile(
  path.join(distDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.join('\n')}
</urlset>
`,
  'utf8',
)

await writeFile(
  path.join(distDir, 'robots.txt'),
  `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`,
  'utf8',
)

const domain = process.env.VITE_CNAME?.trim()
if (domain) {
  await writeFile(path.join(distDir, 'CNAME'), `${domain}\n`, 'utf8')
  console.log(`postbuild: wrote dist/CNAME for ${domain}`)
} else {
  console.log('postbuild: VITE_CNAME not set, skipping CNAME generation')
}

console.log(`postbuild: wrote ${pages.length} HTML routes, sitemap.xml, robots.txt, 404.html`)
