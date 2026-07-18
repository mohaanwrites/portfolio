interface AboutProps {
  summary: string;
}

export default function About({ summary }: AboutProps) {
  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">About</div>
      <h2 className="font-display text-4xl font-semibold tracking-tight mb-6">A little about me</h2>
      <div className="prose prose-slate dark:prose-invert max-w-none text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
        <p>{summary}</p>
      </div>
    </div>
  );
}
