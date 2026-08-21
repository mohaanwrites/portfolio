import { describe, expect, it } from 'vitest';
import { isWritingHash, parseHash } from './hashView';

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

describe('isWritingHash', () => {
  it('detects notes and quotes destinations', () => {
    expect(isWritingHash('notes')).toBe(true);
    expect(isWritingHash('notes/slug')).toBe(true);
    expect(isWritingHash('quotes')).toBe(true);
    expect(isWritingHash('contact')).toBe(false);
  });
});
