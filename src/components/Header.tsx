import { Moon, Sun, Command } from 'lucide-react';

interface HeaderProps {
  name: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenPalette: () => void;
}

export default function Header({ name, theme, onToggleTheme, onOpenPalette }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-lg dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="font-semibold tracking-tight text-lg">{name}</div>

        <div className="flex items-center gap-2">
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
