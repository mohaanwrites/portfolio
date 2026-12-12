import { Resume } from '../types/resume';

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

export function cityFromLocation(location: string): string {
  return location.split(',')[0]?.trim() || location;
}

export function metaForView(resume: Resume): PageMeta {
  const name = resume.basics.name;
  const title = resume.basics.title;
  const city = cityFromLocation(resume.basics.location);

  return {
    title: `${title} in ${city} — ${name}`,
    description: clipDescription(
      `${title} in ${city}. 15+ years leading health-tech, payments, and cloud teams. Open to hiring conversations.`,
    ),
    path: '/',
    type: 'profile',
    imageAlt: `${name}, ${title} in ${city}`,
  };
}

export function personJsonLd(resume: Resume) {
  const skills = Object.values(resume.skills).flat().filter(Boolean);
  const sameAs = [resume.basics.profiles.github, resume.basics.profiles.linkedin, resume.basics.profiles.twitter].filter(
    (url): url is string => Boolean(url),
  );
  const city = cityFromLocation(resume.basics.location);
  const locationParts = resume.basics.location.split(',');
  const countryName = locationParts[locationParts.length - 1]?.trim();
  const addressCountry = countryName === 'India' ? 'IN' : countryName;

  return {
    '@type': 'Person',
    '@id': `${SITE_ORIGIN}/#person`,
    name: resume.basics.name,
    jobTitle: resume.basics.title,
    description: metaForView(resume).description,
    url: SITE_ORIGIN,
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
      occupationLocation: {
        '@type': 'City',
        name: city,
      },
    },
    sameAs,
    knowsAbout: skills,
  };
}

export function jsonLdFor(meta: PageMeta, resume: Resume): Record<string, unknown> {
  const person = personJsonLd(resume);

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
