import { describe, expect, it } from 'vitest';
import {
  getBasePath,
  isWritingHash,
  parseHash,
  parseLocation,
  parsePathname,
  shouldClientNav,
  toHref,
} from './hashView';

describe('parseHash', () => {
  it('treats empty and section hashes as the portfolio', () => {
    expect(parseHash('')).toEqual({ kind: 'portfolio', section: '' });
    expect(parseHash('#contact')).toEqual({ kind: 'portfolio', section: 'contact' });
    expect(parseHash('about')).toEqual({ kind: 'portfolio', section: 'about' });
  });

  it('parses notes index and slug views', () => {
    expect(parseHash('#notes')).toEqual({ kind: 'notes' });
    expect(parseHash('#notes/guardrails-before-speed')).toEqual({
      kind: 'notes',
      slug: 'guardrails-before-speed',
    });
    expect(parseHash('#notes/')).toEqual({ kind: 'notes' });
  });

  it('parses the quotes view', () => {
    expect(parseHash('#quotes')).toEqual({ kind: 'quotes' });
  });
});

describe('parsePathname', () => {
  it('reads notes and quotes from the path', () => {
    expect(parsePathname('/notes')).toEqual({ kind: 'notes' });
    expect(parsePathname('/notes/guardrails-before-speed')).toEqual({
      kind: 'notes',
      slug: 'guardrails-before-speed',
    });
    expect(parsePathname('/quotes/')).toEqual({ kind: 'quotes' });
  });

  it('ignores a repository prefix', () => {
    expect(parsePathname('/portfolio/notes')).toEqual({ kind: 'notes' });
    expect(parsePathname('/portfolio/quotes')).toEqual({ kind: 'quotes' });
  });

  it('returns null for the homepage', () => {
    expect(parsePathname('/')).toBeNull();
    expect(parsePathname('/portfolio')).toBeNull();
  });
});

describe('parseLocation', () => {
  it('prefers the pathname over a leftover hash', () => {
    expect(parseLocation('/quotes', '#notes')).toEqual({ kind: 'quotes' });
  });

  it('falls back to hash routes for old links', () => {
    expect(parseLocation('/', '#notes/guardrails-before-speed')).toEqual({
      kind: 'notes',
      slug: 'guardrails-before-speed',
    });
  });
});

describe('toHref and getBasePath', () => {
  it('builds root-relative writing URLs', () => {
    expect(toHref('notes', '/')).toBe('/notes');
    expect(toHref('notes/guardrails-before-speed', '/')).toBe('/notes/guardrails-before-speed');
    expect(toHref('quotes', '/')).toBe('/quotes');
    expect(toHref('contact', '/')).toBe('/#contact');
    expect(toHref('', '/')).toBe('/');
  });

  it('keeps a repository prefix', () => {
    expect(getBasePath('/portfolio/notes')).toBe('/portfolio');
    expect(toHref('quotes', '/portfolio/notes')).toBe('/portfolio/quotes');
    expect(toHref('about', '/portfolio')).toBe('/portfolio/#about');
  });
});

describe('isWritingHash', () => {
  it('detects notes and quotes destinations', () => {
    expect(isWritingHash('notes')).toBe(true);
    expect(isWritingHash('notes/slug')).toBe(true);
    expect(isWritingHash('quotes')).toBe(true);
    expect(isWritingHash('contact')).toBe(false);
  });
});

describe('shouldClientNav', () => {
  it('ignores modified clicks', () => {
    expect(shouldClientNav({ metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, button: 0 })).toBe(true);
    expect(shouldClientNav({ metaKey: true, ctrlKey: false, shiftKey: false, altKey: false, button: 0 })).toBe(false);
  });
});
