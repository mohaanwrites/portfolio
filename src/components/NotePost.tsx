import { Note } from '../types/writing';
import InternalLink from '../lib/internalLink';

interface NotePostProps {
  note: Note | undefined;
  notesHref: string;
  onBack: () => void;
}

export default function NotePost({ note, notesHref, onBack }: NotePostProps) {
  if (!note) {
    return (
      <div>
        <InternalLink
          href={notesHref}
          className="text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          onNavigate={onBack}
        >
          ← Notes
        </InternalLink>
        <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">That note could not be found.</p>
      </div>
    );
  }

  return (
    <article>
      <InternalLink
        href={notesHref}
        className="text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        onNavigate={onBack}
      >
        ← Notes
      </InternalLink>
      <h1 className="font-display mt-6 text-3xl font-semibold tracking-tight">{note.title}</h1>
      <time className="mt-2 block text-sm tabular-nums text-slate-500 dark:text-slate-400" dateTime={note.date}>
        {note.date}
      </time>
      <div
        className="prose prose-slate dark:prose-invert mt-8 max-w-none prose-headings:font-display prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg prose-p:text-[15px] prose-p:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: note.html }}
      />
    </article>
  );
}
