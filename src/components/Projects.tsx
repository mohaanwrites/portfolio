import { ExternalLink, Github } from 'lucide-react';
import { Project } from '../types/resume';
import { motion } from 'framer-motion';

interface ProjectsProps {
  projects: Project[];
}

export default function Projects({ projects }: ProjectsProps) {
  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">Selected Work</div>
      <h2 className="font-display text-4xl font-semibold tracking-tight mb-8">Projects</h2>

      <div className="grid gap-4">
        {projects.map((project, index) => (
          <motion.div
            key={index}
            className="card group rounded-3xl border border-slate-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900"
            whileHover={{ y: -1 }}
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                <h3 className="font-semibold text-xl tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {project.name}
                </h3>
                <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">{project.description}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tech.map((t, i) => (
                <span key={i} className="text-xs rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-px text-slate-600 dark:text-slate-300">
                  {t}
                </span>
              ))}
            </div>

            {project.highlights && project.highlights.length > 0 && (
              <div className="mt-3 text-xs text-blue-600 dark:text-blue-400">{project.highlights.join(' • ')}</div>
            )}

            <div className="mt-4 flex gap-4 text-sm">
              {project.url && (
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline text-blue-600 dark:text-blue-400">
                  Live <ExternalLink size={14} />
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline text-blue-600 dark:text-blue-400">
                  GitHub <Github size={14} />
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
