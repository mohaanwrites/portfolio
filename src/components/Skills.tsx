import { Skills as SkillsType } from '../types/resume';
import { motion } from 'framer-motion';

interface SkillsProps {
  skills: SkillsType;
}

export default function Skills({ skills }: SkillsProps) {
  const categories = [
    { label: 'Languages', items: skills.languages },
    { label: 'Frameworks & Libraries', items: skills.frameworks },
    { label: 'Tools', items: skills.tools },
    { label: 'Cloud', items: skills.cloud },
    { label: 'Message Queues', items: skills.queues },
    { label: 'Platforms', items: skills.platform },
    { label: 'Databases', items: skills.databases },
    { label: 'Domain', items: skills.domain },
    { label: 'DevOps', items: skills.devops },
    { label: 'Generative AI', items: skills.genai },
    { label: 'Other', items: skills.other },
  ];

  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">Expertise</div>
      <h2 className="font-display text-4xl font-semibold tracking-tight mb-8">Skills &amp; Tools</h2>

      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-9">
        {categories.map((cat, idx) => (
          <div key={idx}>
            <div className="font-medium text-sm mb-3 text-slate-500 dark:text-slate-400">{cat.label}</div>
            <div className="flex flex-wrap gap-2">
              {cat.items.map((skill, sIdx) => (
                <motion.span
                  key={sIdx}
                  whileHover={{ scale: 1.02 }}
                  className="skill-tag inline-block rounded-2xl bg-slate-100 dark:bg-zinc-900 px-3.5 py-1 text-sm border border-transparent dark:border-zinc-800"
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
