import { marked } from 'marked';
import { Note } from '../types/writing';

marked.setOptions({ gfm: true });

const files = import.meta.glob('../../content/notes/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

export function slugFromFilename(filepath: string): string {
  const base = filepath.replace(/\\/g, '/').split('/').pop() ?? filepath;
  return base.replace(/\.md$/i, '');
}

interface NoteFrontmatter {
  title?: string;
  date?: string;
  excerpt?: string;
  draft?: boolean;
}

export function parseFrontmatter(raw: string): { data: NoteFrontmatter; content: string } {
  const text = raw.replace(/^\uFEFF/, '');
  const match = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) {
    return { data: {}, content: text };
  }

  const data: NoteFrontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const colon = trimmed.indexOf(':');
    if (colon <= 0) {
      continue;
    }

    const key = trimmed.slice(0, colon).trim();
    let value = trimmed.slice(colon + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    }

    if (key === 'title') data.title = value;
    else if (key === 'date') data.date = value;
    else if (key === 'excerpt') data.excerpt = value;
    else if (key === 'draft') data.draft = value === 'true' || value === 'yes';
  }

  return { data, content: text.slice(match[0].length) };
}

function excerptFromMarkdown(body: string): string {
  const paragraph = body
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/[*_`]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim(),
    )
    .find((block) => block.length > 0);

  if (!paragraph) {
    return '';
  }

  return paragraph.length > 160 ? `${paragraph.slice(0, 157).trimEnd()}…` : paragraph;
}

export function parseNote(filepath: string, raw: string): Note | null {
  const { data, content } = parseFrontmatter(raw);
  const title = data.title?.trim() ?? '';
  const date = data.date?.trim() ?? '';

  if (!title || !date) {
    console.warn(`[notes] skipping ${filepath}: title and date are required`);
    return null;
  }

  const excerpt =
    typeof data.excerpt === 'string' && data.excerpt.trim()
      ? data.excerpt.trim()
      : excerptFromMarkdown(content);

  return {
    slug: slugFromFilename(filepath),
    title,
    date,
    excerpt,
    html: marked.parse(content, { async: false }) as string,
    draft: Boolean(data.draft),
  };
}

export function selectPublishedNotes(notes: Note[], isDev: boolean): Note[] {
  const visible = isDev ? notes : notes.filter((note) => !note.draft);
  return [...visible].sort((a, b) => b.date.localeCompare(a.date));
}

const parsed = Object.entries(files)
  .map(([filepath, raw]) => parseNote(filepath, raw))
  .filter((note): note is Note => note !== null);

export const notes: Note[] = selectPublishedNotes(parsed, import.meta.env.DEV);

export function getNote(slug: string): Note | undefined {
  return notes.find((note) => note.slug === slug);
}
