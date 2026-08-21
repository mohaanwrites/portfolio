import { describe, expect, it } from 'vitest';
import resumeData from '../data/resume.json';
import { Resume } from '../types/resume';
import { quotes } from './quotes';
import { notes, getNote } from './notes';
import { clipDescription, jsonLdFor, metaForView, SITE_ORIGIN, siteUrl } from './seo';

const resume = resumeData as Resume;

describe('clipDescription', () => {
  it('keeps short text and trims long text', () => {
    expect(clipDescription('Short.')).toBe('Short.');
    expect(clipDescription('a'.repeat(200)).endsWith('…')).toBe(true);
    expect(clipDescription('a'.repeat(200)).length).toBe(160);
  });
});

describe('metaForView', () => {
  it('builds homepage title and description from the resume', () => {
    const meta = metaForView({ kind: 'portfolio', section: '' }, resume, notes, quotes, getNote);
    expect(meta.title).toContain(resume.basics.name);
    expect(meta.title).toContain(resume.basics.title);
    expect(meta.path).toBe('/');
    expect(meta.type).toBe('profile');
    expect(meta.description.length).toBeGreaterThan(40);
    expect(meta.description.length).toBeLessThanOrEqual(160);
  });

  it('builds note article meta from the slug', () => {
    const meta = metaForView(
      { kind: 'notes', slug: 'guardrails-before-speed' },
      resume,
      notes,
      quotes,
      getNote,
    );
    expect(meta.title).toMatch(/Guardrails before speed/);
    expect(meta.path).toBe('/notes/guardrails-before-speed');
    expect(meta.type).toBe('article');
    expect(meta.publishedTime).toBe('2026-08-01');
  });

  it('builds collection meta for notes and quotes', () => {
    expect(metaForView({ kind: 'notes' }, resume, notes, quotes, getNote).path).toBe('/notes');
    expect(metaForView({ kind: 'quotes' }, resume, notes, quotes, getNote).path).toBe('/quotes');
  });
});

describe('jsonLdFor', () => {
  it('emits Person + WebSite + ProfilePage on the homepage', () => {
    const meta = metaForView({ kind: 'portfolio', section: '' }, resume, notes, quotes, getNote);
    const graph = jsonLdFor(meta, resume, notes, quotes) as { '@graph': Array<{ '@type': string }> };
    const types = graph['@graph'].map((node) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['Person', 'WebSite', 'ProfilePage']));
  });

  it('emits BlogPosting for a note', () => {
    const note = getNote('guardrails-before-speed');
    const meta = metaForView({ kind: 'notes', slug: note?.slug }, resume, notes, quotes, getNote);
    const graph = jsonLdFor(meta, resume, notes, quotes, note) as {
      '@graph': Array<{ '@type': string; url?: string }>;
    };
    const types = graph['@graph'].map((node) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['Person', 'BlogPosting']));
    expect(graph['@graph'].some((node) => node.url === `${SITE_ORIGIN}/notes/guardrails-before-speed`)).toBe(true);
  });
});

describe('siteUrl', () => {
  it('joins origin and path', () => {
    expect(siteUrl('/')).toBe(`${SITE_ORIGIN}/`);
    expect(siteUrl('/notes')).toBe(`${SITE_ORIGIN}/notes`);
  });
});
