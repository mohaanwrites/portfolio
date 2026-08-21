export type HashView =
  | { kind: 'portfolio'; section: string }
  | { kind: 'notes'; slug?: string }
  | { kind: 'quotes' };

const WRITING_SUFFIX = /\/(notes(?:\/[^/]+)?|quotes)$/;

export function parseHash(hash: string): HashView {
  const raw = hash.replace(/^#/, '').trim();

  if (raw === 'quotes') {
    return { kind: 'quotes' };
  }

  if (raw === 'notes') {
    return { kind: 'notes' };
  }

  if (raw.startsWith('notes/')) {
    const slug = raw.slice('notes/'.length).trim();
    return slug ? { kind: 'notes', slug } : { kind: 'notes' };
  }

  return { kind: 'portfolio', section: raw };
}

export function parsePathname(pathname: string): HashView | null {
  const parts = pathname
    .split('/')
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });

  const quotesAt = parts.lastIndexOf('quotes');
  if (quotesAt !== -1 && quotesAt === parts.length - 1) {
    return { kind: 'quotes' };
  }

  const notesAt = parts.lastIndexOf('notes');
  if (notesAt !== -1) {
    const rest = parts.slice(notesAt + 1);
    if (rest.length === 0) {
      return { kind: 'notes' };
    }
    if (rest.length === 1) {
      return { kind: 'notes', slug: rest[0] };
    }
  }

  return null;
}

export function parseLocation(pathname: string, hash: string): HashView {
  return parsePathname(pathname) ?? parseHash(hash);
}

export function isWritingHash(id: string): boolean {
  return id === 'notes' || id === 'quotes' || id.startsWith('notes/');
}

export function getBasePath(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned.replace(WRITING_SUFFIX, '');
}

export function toHref(id: string, pathname = '/'): string {
  const base = getBasePath(pathname);

  if (isWritingHash(id)) {
    const path = `${base}/${id}`.replace(/\/+/g, '/');
    return path.startsWith('/') ? path : `/${path}`;
  }

  if (!id) {
    return base || '/';
  }

  return `${base}/#${id}`.replace(/^\/?#/, '/#');
}

export function writingId(view: HashView): string | null {
  if (view.kind === 'quotes') {
    return 'quotes';
  }
  if (view.kind === 'notes') {
    return view.slug ? `notes/${view.slug}` : 'notes';
  }
  return null;
}

export function shouldClientNav(event: {
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  button: number;
}): boolean {
  return !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
}
