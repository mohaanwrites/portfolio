import { describe, expect, it, vi } from 'vitest';
import { parseNote, selectPublishedNotes, slugFromFilename } from './notes';

describe('slugFromFilename', () => {
  it('uses the markdown filename', () => {
    expect(slugFromFilename('../../content/notes/guardrails-before-speed.md')).toBe(
      'guardrails-before-speed',
    );
  });
});

describe('parseNote', () => {
  it('reads frontmatter, html, and excerpt', () => {
    const note = parseNote(
      'content/notes/example.md',
      `---
title: Example note
date: 2026-08-01
excerpt: A short summary.
---

Hello **world**.

## Heading
`,
    );

    expect(note).toMatchObject({
      slug: 'example',
      title: 'Example note',
      date: '2026-08-01',
      excerpt: 'A short summary.',
      draft: false,
    });
    expect(note?.html).toContain('<strong>world</strong>');
    expect(note?.html).toContain('<h2>');
  });

  it('skips files without a title or date', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(parseNote('missing.md', 'just a body')).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('falls back to the first paragraph when excerpt is omitted', () => {
    const note = parseNote(
      'content/notes/plain.md',
      `---
title: Plain
date: 2026-01-02
---

First paragraph of the note.

Second paragraph.
`,
    );

    expect(note?.excerpt).toBe('First paragraph of the note.');
  });

  it('parses quoted values and draft flags', () => {
    const note = parseNote(
      'content/notes/draft.md',
      `---
title: "Quoted title"
date: 2026-03-04
draft: true
---

Body
`,
    );

    expect(note).toMatchObject({
      title: 'Quoted title',
      date: '2026-03-04',
      draft: true,
    });
  });
});

describe('selectPublishedNotes', () => {
  const notes = [
    {
      slug: 'newer',
      title: 'Newer',
      date: '2026-08-02',
      excerpt: '',
      html: '',
      draft: false,
    },
    {
      slug: 'draft',
      title: 'Draft',
      date: '2026-08-03',
      excerpt: '',
      html: '',
      draft: true,
    },
    {
      slug: 'older',
      title: 'Older',
      date: '2026-07-01',
      excerpt: '',
      html: '',
      draft: false,
    },
  ];

  it('hides drafts in production and sorts by date descending', () => {
    expect(selectPublishedNotes(notes, false).map((note) => note.slug)).toEqual(['newer', 'older']);
  });

  it('keeps drafts in development, still sorted by date', () => {
    expect(selectPublishedNotes(notes, true).map((note) => note.slug)).toEqual([
      'draft',
      'newer',
      'older',
    ]);
  });
});
