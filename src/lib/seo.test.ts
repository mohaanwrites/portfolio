import { describe, expect, it } from 'vitest';
import resumeData from '../data/resume.json';
import { Resume } from '../types/resume';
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
  it('builds a recruiter-facing homepage title and description', () => {
    const meta = metaForView(resume);
    expect(meta.title).toBe('Technical Engineering Manager in Chennai — Mohaan Balakrishnan');
    expect(meta.description).toContain('Technical Engineering Manager in Chennai');
    expect(meta.description).toContain('hiring');
    expect(meta.path).toBe('/');
    expect(meta.type).toBe('profile');
    expect(meta.description.length).toBeGreaterThan(40);
    expect(meta.description.length).toBeLessThanOrEqual(160);
  });
});

describe('jsonLdFor', () => {
  it('emits Person + WebSite + ProfilePage on the homepage', () => {
    const meta = metaForView(resume);
    const graph = jsonLdFor(meta, resume) as {
      '@graph': Array<{ '@type': string; address?: { addressLocality?: string }; hasOccupation?: { name?: string } }>;
    };
    const types = graph['@graph'].map((node) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['Person', 'WebSite', 'ProfilePage']));
    const person = graph['@graph'].find((node) => node['@type'] === 'Person');
    expect(person?.address?.addressLocality).toBe('Chennai');
    expect(person?.hasOccupation?.name).toBe('Technical Engineering Manager');
  });
});

describe('siteUrl', () => {
  it('joins origin and path', () => {
    expect(siteUrl('/')).toBe(`${SITE_ORIGIN}/`);
    expect(siteUrl('/contact')).toBe(`${SITE_ORIGIN}/contact`);
  });
});
