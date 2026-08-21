import { Resume } from '../types/resume';
import { Note, Quote } from '../types/writing';
import { HashView } from './hashView';

export const SITE_ORIGIN = 'https://mohaanbalakrishnan.dev';
export const OG_IMAGE_PATH = '/og-image.png';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  type: 'website' | 'article' | 'profile';
  publishedTime?: string;
  imageAlt: string;
}

const JSON_LD_ID = 'json-ld';

export function siteUrl(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === '/') {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}${normalized}`;
}

export function clipDescription(text: string, max = 160): string {
  const compact = text.replace(/\s+/g, ' ').trim();
  if (compact.length <= max) {
    return compact;
  }
  return `${compact.slice(0, max - 1).trimEnd()}…`;
}

export function metaForView(
  view: HashView,
  resume: Resume,
  notes: Note[],
  quotes: Quote[],
  getNote: (slug: string) => Note | undefined,
): PageMeta {
  const name = resume.basics.name;
  const title = resume.basics.title;
  const location = resume.basics.location;
  const imageAlt = `${name}, ${title}`;

  if (view.kind === 'quotes') {
    return {
      title: `Quotes • ${name}`,
      description: clipDescription(
        quotes.length
          ? `Lines ${name} keeps — ${quotes.length} quotes on systems, design, and craft.`
          : `Favourite quotes collected by ${name}.`,
      ),
      path: '/quotes',
      type: 'website',
      imageAlt,
    };
  }

  if (view.kind === 'notes') {
    if (view.slug) {
      const note = getNote(view.slug);
      if (!note) {
        return {
          title: `Note not found • ${name}`,
          description: `That note could not be found on ${name}'s site.`,
          path: `/notes/${view.slug}`,
          type: 'article',
          imageAlt,
        };
      }
      return {
        title: `${note.title} • ${name}`,
        description: clipDescription(note.excerpt || note.title),
        path: `/notes/${note.slug}`,
        type: 'article',
        publishedTime: note.date,
        imageAlt: note.title,
      };
    }

    return {
      title: `Notes • ${name}`,
      description: clipDescription(
        notes.length
          ? `Notes, essays, and working thoughts from ${name} on engineering, AI in the SDLC, and craft.`
          : `Notes from ${name}.`,
      ),
      path: '/notes',
      type: 'website',
      imageAlt,
    };
  }

  return {
    title: `${name} — ${title}`,
    description: clipDescription(
      `${name} is a ${title} in ${location}, leading scalable product engineering, design systems, and AI in the SDLC.`,
    ),
    path: '/',
    type: 'profile',
    imageAlt,
  };
}

export function personJsonLd(resume: Resume) {
  const skills = Object.values(resume.skills).flat().filter(Boolean);
  const sameAs = [resume.basics.profiles.github, resume.basics.profiles.linkedin, resume.basics.profiles.twitter].filter(
    (url): url is string => Boolean(url),
  );

  return {
    '@type': 'Person',
    '@id': `${SITE_ORIGIN}/#person`,
    name: resume.basics.name,
    jobTitle: resume.basics.title,
    url: SITE_ORIGIN,
    email: resume.basics.email ? `mailto:${resume.basics.email}` : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: resume.basics.location,
    },
    sameAs,
    knowsAbout: skills,
  };
}

export function jsonLdFor(
  meta: PageMeta,
  resume: Resume,
  notes: Note[],
  quotes: Quote[],
  note?: Note,
): Record<string, unknown> {
  const person = personJsonLd(resume);

  if (meta.type === 'article' && note) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        {
          '@type': 'BlogPosting',
          headline: note.title,
          datePublished: note.date,
          description: meta.description,
          image: siteUrl(OG_IMAGE_PATH),
          author: { '@id': `${SITE_ORIGIN}/#person` },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': siteUrl(meta.path),
          },
          url: siteUrl(meta.path),
        },
      ],
    };
  }

  if (meta.path === '/notes') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        {
          '@type': 'CollectionPage',
          name: meta.title,
          url: siteUrl('/notes'),
          description: meta.description,
          hasPart: notes.map((item) => ({
            '@type': 'BlogPosting',
            headline: item.title,
            datePublished: item.date,
            url: siteUrl(`/notes/${item.slug}`),
          })),
        },
      ],
    };
  }

  if (meta.path === '/quotes') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        {
          '@type': 'CollectionPage',
          name: meta.title,
          url: siteUrl('/quotes'),
          description: meta.description,
          hasPart: quotes.map((quote) => ({
            '@type': 'Quotation',
            text: quote.text,
            creator: quote.author,
          })),
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        name: resume.basics.name,
        url: SITE_ORIGIN,
        description: meta.description,
        publisher: { '@id': `${SITE_ORIGIN}/#person` },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_ORIGIN}/#profile`,
        url: SITE_ORIGIN,
        name: meta.title,
        about: { '@id': `${SITE_ORIGIN}/#person` },
        mainEntity: { '@id': `${SITE_ORIGIN}/#person` },
      },
    ],
  };
}

function upsertMeta(selector: string, attributes: Record<string, string>, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    for (const [key, value] of Object.entries(attributes)) {
      el.setAttribute(key, value);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyDocumentMeta(meta: PageMeta, graph: unknown, authorName: string) {
  const url = siteUrl(meta.path);
  const image = siteUrl(OG_IMAGE_PATH);

  document.title = meta.title;

  upsertMeta('meta[name="description"]', { name: 'description' }, meta.description);
  upsertMeta('meta[name="author"]', { name: 'author' }, authorName);
  upsertLink('canonical', url);

  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, meta.title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, meta.description);
  upsertMeta('meta[property="og:url"]', { property: 'og:url' }, url);
  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, meta.type === 'article' ? 'article' : 'website');
  upsertMeta('meta[property="og:image"]', { property: 'og:image' }, image);
  upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, meta.imageAlt);

  if (meta.publishedTime) {
    upsertMeta('meta[property="article:published_time"]', { property: 'article:published_time' }, meta.publishedTime);
  }

  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, meta.title);
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, meta.description);
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, image);
  upsertMeta('meta[name="twitter:image:alt"]', { name: 'twitter:image:alt' }, meta.imageAlt);

  let script = document.getElementById(JSON_LD_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(graph);
}
