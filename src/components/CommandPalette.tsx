import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';

interface Section {
  id: string;
  label: string;
  icon: string;
}

interface CommandPaletteProps {
  sections: Section[];
  onNavigate: (id: string) => void;
  onClose: () => void;
}

export default function CommandPalette({ sections, onNavigate, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filtered = sections.filter((s) =>
    s.label.toLowerCase().includes(query.toLowerCase())
  );

  // Keyboard navigation inside palette
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        onNavigate(filtered[selectedIndex].id);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [filtered, selectedIndex, onNavigate]);

  // Reset index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] bg-black/40" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 4, scale: 0.985 }}
        transition={{ duration: 0.12, ease: [0.21, 0.92, 0.25, 1] }}
        className="command-palette w-full max-w-md mx-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-zinc-800">
          <Search className="text-slate-400" size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section..."
            className="flex-1 bg-transparent outline-none text-base placeholder:text-slate-400"
          />
          <div className="text-[10px] px-2 py-px rounded bg-slate-100 dark:bg-zinc-800 text-slate-500">ESC</div>
        </div>

        {/* Results */}
        <div className="max-h-[320px] overflow-auto py-2">
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-slate-500">No matching sections.</div>
          )}

          {filtered.map((section, index) => (
            <button
              key={section.id}
              onClick={() => onNavigate(section.id)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors ${
                index === selectedIndex
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                  : 'hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 text-center text-blue-600 dark:text-blue-400">
                  {index + 1}
                </div>
                <span className="font-medium">{section.label}</span>
              </div>
              <ArrowRight size={16} className={index === selectedIndex ? 'opacity-100' : 'opacity-30'} />
            </button>
          ))}
        </div>

        <div className="border-t border-slate-100 px-4 py-2.5 text-[10px] text-slate-500 dark:border-zinc-800 dark:text-slate-400 flex justify-between">
          <div>↑↓ to navigate • Enter to jump</div>
          <div className="hidden sm:block">⌘K or / to toggle</div>
        </div>
      </motion.div>
    </div>
  );
}
