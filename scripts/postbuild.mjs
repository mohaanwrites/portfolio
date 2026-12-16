import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const distDir = path.resolve('dist')
const origin = process.env.VITE_CNAME?.trim()
  ? `https://${process.env.VITE_CNAME.trim()}`
  : 'https://mohaanbalakrishnan.dev'

const resume = JSON.parse(await readFile(path.resolve('src/data/resume.json'), 'utf8'))

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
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
  next = next.replace(
    /<div id="root"><\/div>/,
    `<div id="root"><div id="prerender">${seo.snapshot}</div></div>`,
  )
  next = setLink(next, 'describedby', `${origin}/llms.txt`)
  return next
}

function cityFromLocation(location) {
  return location.split(',')[0]?.trim() || location
}

function personLd() {
  const skills = Object.values(resume.skills ?? {}).flat().filter(Boolean)
  const city = cityFromLocation(resume.basics.location)
  const countryName = resume.basics.location.split(',').at(-1)?.trim()
  const addressCountry = countryName === 'India' ? 'IN' : countryName
  return {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: resume.basics.name,
    jobTitle: resume.basics.title,
    description: homeDescription,
    url: origin,
    email: resume.basics.email ? `mailto:${resume.basics.email}` : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry,
    },
    homeLocation: {
      '@type': 'Place',
      name: resume.basics.location,
      address: {
        '@type': 'PostalAddress',
        addressLocality: city,
        addressCountry,
      },
    },
    hasOccupation: {
      '@type': 'Occupation',
      name: resume.basics.title,
      occupationLocation: { '@type': 'City', name: city },
    },
    sameAs: [resume.basics.profiles?.github, resume.basics.profiles?.linkedin, resume.basics.profiles?.twitter].filter(
      Boolean,
    ),
    knowsAbout: skills,
  }
}

function homeSnapshot() {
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

  return `
    <header>
      <h1>${esc(resume.basics.name)}</h1>
      <h2>${esc(resume.basics.title)} in ${esc(cityFromLocation(resume.basics.location))}</h2>
      <p>${esc(resume.basics.location)}</p>
      <p>Open to conversations with teams hiring a technical engineering manager in Chennai, or hiring remotely.</p>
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
    <p><a href="mailto:${esc(resume.basics.email)}">${esc(resume.basics.email)}</a></p>
  `
}

function clip(text, max = 160) {
  const compact = String(text).replace(/\s+/g, ' ').trim()
  if (compact.length <= max) return compact
  return `${compact.slice(0, max - 1).trimEnd()}…`
}

function mdLink(label, url, note) {
  const safeLabel = String(label).replace(/[[\]]/g, '')
  const line = `- [${safeLabel}](${url})`
  if (!note) return line
  return `${line}: ${String(note).replace(/\s+/g, ' ').trim()}`
}

function visibleSections(data) {
  const candidates = [
    ['about', 'About', Boolean(data.summary)],
    ['experience', 'Experience', data.experience.length > 0],
    ['education', 'Education', data.education.length > 0],
    ['skills', 'Skills', Object.values(data.skills ?? {}).some((values) => values.length > 0)],
    ['projects', 'Projects', data.projects.length > 0],
    ['certifications', 'Certifications', data.certifications.length > 0],
    [
      'contact',
      'Contact',
      Boolean(data.basics.email || data.basics.profiles?.github || data.basics.profiles?.linkedin),
    ],
  ]
  return candidates.filter(([, , visible]) => visible).map(([id, label]) => ({ id, label }))
}

function renderLlmsTxt(data, siteOrigin) {
  const base = siteOrigin.endsWith('/') ? siteOrigin : `${siteOrigin}/`
  const name = data.basics.name
  const title = data.basics.title
  const city = cityFromLocation(data.basics.location)
  const sectionNotes = {
    about: 'Professional summary.',
    experience: 'Roles, dates, and selected outcomes.',
    education: 'Degrees and institutions.',
    skills: 'Languages, frameworks, cloud, data, and delivery tools.',
    projects: 'Products shipped with those teams.',
    certifications: 'Credentials.',
    contact: 'Email and public profiles. Open to engineering manager roles in Chennai or remote.',
  }

  const lines = [
    `# ${name}`,
    '',
    `> ${title} in ${city}. 15+ years leading health-tech, payments, and cloud teams. Open to hiring conversations.`,
    '',
    `Base URL: ${base}`,
    '',
    String(data.summary).replace(/\s+/g, ' ').trim(),
    '',
    'The site is a single page. Each link below opens that page at the matching section.',
    '',
    '## Sections',
    '',
    mdLink('Home', base, `${title} in ${city}. Full resume.`),
    ...visibleSections(data).map((section) => mdLink(section.label, `${base}#${section.id}`, sectionNotes[section.id])),
  ]

  if (data.experience.length > 0) {
    lines.push(
      '',
      '## Experience',
      '',
      ...data.experience.map((job) =>
        mdLink(
          `${job.title}, ${job.company}`,
          `${base}#experience`,
          `${job.startDate} – ${job.endDate}. ${job.location}.`,
        ),
      ),
    )
  }

  if (data.education.length > 0) {
    lines.push(
      '',
      '## Education',
      '',
      ...data.education.map((item) =>
        mdLink(item.degree, `${base}#education`, `${item.institution}, ${item.startDate} – ${item.endDate}.`),
      ),
    )
  }

  if (data.projects.length > 0) {
    lines.push(
      '',
      '## Projects',
      '',
      ...data.projects.map((project) =>
        mdLink(project.name, project.url || `${base}#projects`, project.description),
      ),
    )
  }

  const profiles = []
  if (data.basics.email) profiles.push(mdLink('Email', `mailto:${data.basics.email}`, data.basics.email))
  if (data.basics.profiles?.github) profiles.push(mdLink('GitHub', data.basics.profiles.github, 'Public code.'))
  if (data.basics.profiles?.linkedin) {
    profiles.push(mdLink('LinkedIn', data.basics.profiles.linkedin, 'Professional profile.'))
  }
  if (data.basics.profiles?.twitter) profiles.push(mdLink('Twitter', data.basics.profiles.twitter, 'Public posts.'))
  if (profiles.length > 0) {
    lines.push('', '## Profiles', '', ...profiles)
  }

  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`
}

async function writePage(relativePath, html) {
  const fullPath = path.join(distDir, relativePath)
  await mkdir(path.dirname(fullPath), { recursive: true })
  await writeFile(fullPath, html, 'utf8')
}

const shell = await readFile(path.join(distDir, 'index.html'), 'utf8')
const name = resume.basics.name
const city = cityFromLocation(resume.basics.location)
const imageAlt = `${name}, ${resume.basics.title} in ${city}`
const homeDescription = clip(
  `${resume.basics.title} in ${city}. 15+ years leading health-tech, payments, and cloud teams. Open to hiring conversations.`,
)

const pages = [
  {
    file: 'index.html',
    title: `${resume.basics.title} in ${city} — ${name}`,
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
          name: `${resume.basics.title} in ${city} — ${name}`,
          about: { '@id': `${origin}/#person` },
          mainEntity: { '@id': `${origin}/#person` },
        },
      ],
    },
    snapshot: homeSnapshot(),
  },
]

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

await writeFile(path.join(distDir, 'llms.txt'), renderLlmsTxt(resume, origin), 'utf8')

const domain = process.env.VITE_CNAME?.trim()
if (domain) {
  await writeFile(path.join(distDir, 'CNAME'), `${domain}\n`, 'utf8')
  console.log(`postbuild: wrote dist/CNAME for ${domain}`)
} else {
  console.log('postbuild: VITE_CNAME not set, skipping CNAME generation')
}

console.log(`postbuild: wrote ${pages.length} HTML routes, sitemap.xml, robots.txt, llms.txt, 404.html`)
