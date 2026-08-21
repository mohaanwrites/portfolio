import { useEffect, useState } from 'react';
import { 
  User, Briefcase, GraduationCap, Wrench, FolderOpen, Award, Mail 
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  User, Briefcase, GraduationCap, Wrench, FolderOpen, Award, Mail
};

interface Section {
  id: string;
  label: string;
  icon: string;
}

interface BottomNavProps {
  sections: Section[];
  onNavigate: (id: string) => void;
}

export default function BottomNav({ sections, onNavigate }: BottomNavProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id || 'about');
  const [visible, setVisible] = useState(false);

  // Hide bottom nav near the very top (hero), show after scrolling
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 280);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Find the section that is most visible
        let maxRatio = 0;
        let visibleId = activeId;

        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > maxRatio) {
            maxRatio = entry.intersectionRatio;
            visibleId = entry.target.id;
          }
        });

        if (visibleId !== activeId) {
          setActiveId(visibleId);
        }
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    // Observe all section ids
    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections, activeId]);

  return (
    <nav 
      className={`fixed bottom-4 left-1/2 z-50 -translate-x-1/2 transition-all duration-200 ${visible ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-2 pointer-events-none'}`}
      aria-label="Section navigation"
    >
      <div className="flex items-center gap-1 rounded-3xl border border-slate-200 bg-white/95 px-1.5 py-1.5 shadow-lg backdrop-blur-xl dark:border-zinc-700 dark:bg-zinc-900/95">
        {sections.map((section) => {
          const Icon = iconMap[section.icon] || User;
          const isActive = activeId === section.id;

          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(section.id);
              }}
              className={`flex flex-col items-center justify-center gap-px rounded-2xl px-3.5 py-1.5 text-[10px] transition-all min-w-[52px] ${
                isActive
                  ? 'nav-item-active bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              <Icon size={15} />
              <span className="font-medium tracking-tight leading-none mt-px">{section.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
