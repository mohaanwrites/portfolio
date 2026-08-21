import { Moon, Sun, Command } from 'lucide-react';
import InternalLink from '../lib/internalLink';

interface HeaderProps {
  name: string;
  theme: 'light' | 'dark';
  currentView: 'portfolio' | 'notes' | 'quotes';
  showNotes: boolean;
  showQuotes: boolean;
  homeHref: string;
  notesHref: string;
  quotesHref: string;
  onToggleTheme: () => void;
  onOpenPalette: () => void;
  onGoHome: () => void;
  onOpenNotes: () => void;
  onOpenQuotes: () => void;
}

export default function Header({
  name,
  theme,
  currentView,
  showNotes,
  showQuotes,
  homeHref,
  notesHref,
  quotesHref,
  onToggleTheme,
  onOpenPalette,
  onGoHome,
  onOpenNotes,
  onOpenQuotes,
}: HeaderProps) {
  const linkClass = (active: boolean) =>
    `text-sm transition-colors ${
      active
        ? 'font-medium text-slate-900 dark:text-slate-100'
        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
        <InternalLink
          href={homeHref}
          className="font-semibold tracking-tight text-lg"
          ariaLabel="Back to portfolio"
          onNavigate={onGoHome}
        >
          {name}
        </InternalLink>

        <div className="flex items-center gap-3 sm:gap-4">
          {showNotes && (
            <InternalLink href={notesHref} className={linkClass(currentView === 'notes')} onNavigate={onOpenNotes}>
              Notes
            </InternalLink>
          )}
          {showQuotes && (
            <InternalLink href={quotesHref} className={linkClass(currentView === 'quotes')} onNavigate={onOpenQuotes}>
              Quotes
            </InternalLink>
          )}

          <button
            onClick={onOpenPalette}
            className="hidden sm:flex items-center gap-1.5 rounded-2xl border border-slate-200 dark:border-zinc-700 px-3 py-1 text-xs hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
            aria-label="Open command palette"
          >
            <Command size={14} />
            <span className="font-mono">/ Ctrl + K</span>
          </button>

          <button
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 hover:bg-slate-50 dark:border-zinc-700 dark:hover:bg-zinc-900 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
