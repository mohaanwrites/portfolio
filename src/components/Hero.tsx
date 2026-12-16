import { ArrowRight, Mail } from 'lucide-react';
import { Basics } from '../types/resume';

interface HeroProps {
  basics: Basics;
  summary: string;
  onScrollTo: (id: string) => void;
}

export default function Hero({ basics, summary, onScrollTo }: HeroProps) {
  // Simple SVG avatar with initials
  const initials = basics.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-6 pt-16 pb-20">
      <div className="flex flex-col items-center text-center">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-4xl font-semibold tracking-tighter mb-6 ring-8 ring-blue-100 dark:ring-blue-950">
          {initials}
        </div>

        <h1 className="font-display text-6xl sm:text-7xl font-semibold tracking-tighter">
          {basics.name}
        </h1>
        <h2 className="mt-3 text-2xl font-normal text-slate-600 dark:text-slate-400">
          {basics.title} in {basics.location.split(',')[0]?.trim()}
        </h2>
        <p className="mt-1 text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          {basics.location}
        </p>

        <p className="mt-6 max-w-md text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {summary.split('. ').slice(0, 2).join('. ')}.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onScrollTo('contact')}
            className="group inline-flex items-center gap-2 rounded-3xl bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-black dark:bg-white dark:text-zinc-950 dark:hover:bg-slate-100 transition-colors"
          >
            Get in touch <Mail size={16} className="group-hover:-translate-x-0.5 transition" />
          </button>
          <button
            onClick={() => onScrollTo('projects')}
            className="group inline-flex items-center gap-2 rounded-3xl border border-slate-200 px-6 py-3 text-sm font-medium hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-900 transition-colors"
          >
            View projects <ArrowRight size={16} className="group-hover:translate-x-0.5 transition" />
          </button>
          <button
            onClick={() => window.open(`mailto:${basics.email}`, '_blank')}
            className="inline-flex items-center gap-2 rounded-3xl px-5 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            Email me
          </button>
        </div>

        <div className="mt-12 text-[10px] uppercase tracking-[3px] text-slate-600 dark:text-slate-400">
          Scroll to explore • Press <span className="font-mono">/</span> or <span className="font-mono">⌘ + K </span> or <span className="font-mono"> Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
