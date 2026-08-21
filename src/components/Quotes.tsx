import { Quote } from '../types/writing';

interface QuotesProps {
  quotes: Quote[];
}

export default function Quotes({ quotes }: QuotesProps) {
  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
        Quotes
      </div>
      <h2 className="font-display text-3xl font-semibold tracking-tight mb-10">Lines I keep</h2>

      {quotes.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">No quotes yet.</p>
      ) : (
        <ul className="space-y-10">
          {quotes.map((quote, index) => (
            <li
              key={`${quote.author}-${index}`}
              className={index > 0 ? 'border-t border-slate-100 pt-10 dark:border-zinc-800' : ''}
            >
              <blockquote className="font-display max-w-2xl text-lg italic leading-relaxed text-slate-700 dark:text-slate-300 sm:text-xl">
                {quote.text}
              </blockquote>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                — {quote.author}
                {quote.source ? `, ${quote.source}` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
