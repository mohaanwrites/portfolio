export type HashView =
  | { kind: 'portfolio'; section: string }
  | { kind: 'notes'; slug?: string }
  | { kind: 'quotes' };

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

export function isWritingHash(id: string): boolean {
  return id === 'notes' || id === 'quotes' || id.startsWith('notes/');
}
