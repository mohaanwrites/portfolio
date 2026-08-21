import { Note } from '../types/writing';

interface NotePostProps {
  note: Note | undefined;
  onBack: () => void;
}

export default function NotePost({ note, onBack }: NotePostProps) {
  if (!note) {
    return (
      <div>
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          ← Notes
        </button>
        <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">That note could not be found.</p>
      </div>
    );
  }

  return (
    <article>
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
      >
        ← Notes
      </button>
      <h1 className="font-display mt-6 text-3xl font-semibold tracking-tight">{note.title}</h1>
      <p className="mt-2 text-sm tabular-nums text-slate-500 dark:text-slate-400">{note.date}</p>
      <div
        className="prose prose-slate dark:prose-invert mt-8 max-w-none prose-headings:font-display prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-p:text-[15px] prose-p:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: note.html }}
      />
    </article>
  );
}
