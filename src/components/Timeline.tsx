import { motion } from 'framer-motion';
import { Experience, Education } from '../types/resume';

interface TimelineProps {
  items: (Experience | Education)[];
  title: string;
}

export default function Timeline({ items, title }: TimelineProps) {
  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">{title}</div>
      <h2 className="font-display text-4xl font-semibold tracking-tight mb-8">{title}</h2>

      <div className="space-y-8">
        {items.map((item, index) => {
          const isExp = 'company' in item;
          const companyOrSchool = isExp ? (item as Experience).company : (item as Education).institution;
          const roleOrDegree = isExp ? (item as Experience).title : (item as Education).degree;

          return (
            <motion.div 
              key={index}
              className="relative pl-8 border-l border-slate-200 dark:border-zinc-800"
              initial={{ opacity: 0.6, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(index * 0.03, 0.15) }}
            >
              <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-600" />

              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4">
                <div>
                  <h3 className="font-semibold text-lg tracking-tight">{roleOrDegree}</h3>
                  <div className="text-slate-600 dark:text-slate-400">{companyOrSchool}</div>
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 sm:mt-0">
                  <time dateTime={item.startDate}>{item.startDate}</time>
                  {' — '}
                  <time dateTime={item.endDate === 'Present' ? undefined : item.endDate}>{item.endDate}</time>
                  {item.location && <span className="hidden sm:inline"> • {item.location}</span>}
                </div>
              </div>

              {isExp && (item as Experience).highlights && (
                <ul className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {(item as Experience).highlights.map((h, i) => (
                    <li key={i} className="flex gap-2 leading-snug">
                      <span className="mt-1.5 block h-px w-3 bg-slate-300 dark:bg-zinc-600 flex-shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}

              {!isExp && (item as Education).description && (
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {(item as Education).description}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
