import { Note } from '../types/writing';

interface NotesIndexProps {
  notes: Note[];
  onOpenNote: (slug: string) => void;
}

export default function NotesIndex({ notes, onOpenNote }: NotesIndexProps) {
  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
        Mohaan's Scratch Pad
      </div>
      <h2 className="font-display text-xl font-semibold tracking-tight mb-8">Notes, Essays and Blogs</h2>

      {notes.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">No notes yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-zinc-800">
          {notes.map((note) => (
            <li key={note.slug} className="py-5 first:pt-0">
              <button
                type="button"
                onClick={() => onOpenNote(note.slug)}
                className="group w-full text-left"
              >
                <div className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{note.date}</div>
                <div className="mt-1 font-medium tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {note.title}
                </div>
                {note.excerpt && (
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{note.excerpt}</p>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
