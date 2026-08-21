import { Note } from '../types/writing';
import InternalLink from '../lib/internalLink';

interface NotesIndexProps {
  notes: Note[];
  hrefForNote: (slug: string) => string;
  onOpenNote: (slug: string) => void;
}

export default function NotesIndex({ notes, hrefForNote, onOpenNote }: NotesIndexProps) {
  return (
    <div>
      <p className="uppercase tracking-[1.5px] text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
        Mohaan's Scratch Pad
      </p>
      <h1 className="font-display text-xl font-semibold tracking-tight mb-8">Notes</h1>

      {notes.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">No notes yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-zinc-800">
          {notes.map((note) => (
            <li key={note.slug} className="py-5 first:pt-0">
              <InternalLink
                href={hrefForNote(note.slug)}
                className="group block w-full text-left"
                onNavigate={() => onOpenNote(note.slug)}
              >
                <time className="text-xs tabular-nums text-slate-500 dark:text-slate-400" dateTime={note.date}>
                  {note.date}
                </time>
                <div className="mt-1 font-medium tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {note.title}
                </div>
                {note.excerpt && (
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{note.excerpt}</p>
                )}
              </InternalLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
