import { Moon, Sun, Command } from 'lucide-react';

interface HeaderProps {
  name: string;
  theme: 'light' | 'dark';
  currentView: 'portfolio' | 'notes' | 'quotes';
  showNotes: boolean;
  showQuotes: boolean;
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
        <button
          type="button"
          onClick={onGoHome}
          className="font-semibold tracking-tight text-lg"
          aria-label="Back to portfolio"
        >
          {name}
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          {showNotes && (
            <button type="button" onClick={onOpenNotes} className={linkClass(currentView === 'notes')}>
              Notes
            </button>
          )}
          {showQuotes && (
            <button type="button" onClick={onOpenQuotes} className={linkClass(currentView === 'quotes')}>
              Quotes
            </button>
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
