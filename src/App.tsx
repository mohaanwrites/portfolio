import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import resumeData from './data/resume.json';
import { Resume } from './types/resume';

import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Timeline from './components/Timeline';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import BottomNav from './components/BottomNav';
import CommandPalette from './components/CommandPalette';
import Quotes from './components/Quotes';
import NotesIndex from './components/NotesIndex';
import NotePost from './components/NotePost';
import { quotes } from './lib/quotes';
import { getNote, notes } from './lib/notes';
import { isWritingHash, parseHash } from './lib/hashView';

const resume = resumeData as Resume;

const sections = [
  { id: 'about', label: 'About', icon: 'User' },
  { id: 'experience', label: 'Experience', icon: 'Briefcase' },
  { id: 'education', label: 'Education', icon: 'GraduationCap' },
  { id: 'skills', label: 'Skills', icon: 'Wrench' },
  { id: 'projects', label: 'Projects', icon: 'FolderOpen' },
  { id: 'certifications', label: 'Certifications', icon: 'Award' },
  { id: 'contact', label: 'Contact', icon: 'Mail' },
].filter((section) => {
  switch (section.id) {
    case 'about':
      return Boolean(resume.summary);
    case 'experience':
      return resume.experience.length > 0;
    case 'education':
      return resume.education.length > 0;
    case 'skills':
      return Object.values(resume.skills).some((values) => values.length > 0);
    case 'projects':
      return resume.projects.length > 0;
    case 'certifications':
      return resume.certifications.length > 0;
    case 'contact':
      return Boolean(resume.basics.email || resume.basics.profiles?.github || resume.basics.profiles?.linkedin);
    default:
      return true;
  }
});

const getStoredTheme = (): 'light' | 'dark' => {
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors and fall back to system preference.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getStoredTheme);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [locationHash, setLocationHash] = useState(() => window.location.hash);

  const sectionIds = useMemo(() => sections.map((section) => section.id), []);
  const view = useMemo(() => parseHash(locationHash), [locationHash]);
  const showNotes = notes.length > 0;
  const showQuotes = quotes.length > 0;

  const paletteItems = useMemo(
    () => [
      ...sections.map((section) => ({ id: section.id, label: section.label })),
      ...(showNotes ? [{ id: 'notes', label: 'Notes' }] : []),
      ...(showQuotes ? [{ id: 'quotes', label: 'Quotes' }] : []),
      ...notes.map((note) => ({ id: `notes/${note.slug}`, label: note.title })),
    ],
    [showNotes, showQuotes],
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage access errors in restricted environments.
    }
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
      if (e.key === '/' && !isPaletteOpen) {
        const active = document.activeElement as HTMLElement | null;
        const isTyping = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          setIsPaletteOpen(true);
        }
      }
      if (e.key === 'Escape' && isPaletteOpen) {
        setIsPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaletteOpen]);

  useEffect(() => {
    const onHashChange = () => setLocationHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const goTo = (id: string) => {
    window.history.replaceState({}, '', `#${id}`);
    setLocationHash(`#${id}`);
    setIsPaletteOpen(false);
  };

  const scrollToSection = (id: string) => {
    const normalizedId = sectionIds.includes(id) ? id : 'about';
    goTo(normalizedId);
  };

  useEffect(() => {
    if (view.kind !== 'portfolio') {
      window.scrollTo({ top: 0 });
      return;
    }

    const targetId = sectionIds.includes(view.section) ? view.section : '';
    if (!targetId) {
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) {
      return;
    }

    const offset = 80;
    const bodyRect = document.body.getBoundingClientRect().top;
    const elementPosition = el.getBoundingClientRect().top;
    const offsetPosition = elementPosition - bodyRect - offset;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
  }, [view, sectionIds]);

  useEffect(() => {
    const siteName = resume.basics.name;
    if (view.kind === 'quotes') {
      document.title = `Quotes • ${siteName}`;
      return;
    }
    if (view.kind === 'notes') {
      if (view.slug) {
        const note = getNote(view.slug);
        document.title = note ? `${note.title} • ${siteName}` : `Notes • ${siteName}`;
        return;
      }
      document.title = `Notes • ${siteName}`;
      return;
    }
    document.title = `${siteName} • Portfolio`;
  }, [view]);

  const currentView = view.kind === 'quotes' ? 'quotes' : view.kind === 'notes' ? 'notes' : 'portfolio';
  const isPortfolio = view.kind === 'portfolio';

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-zinc-950 dark:text-slate-200 selection:bg-blue-200 dark:selection:bg-blue-900">
      <Header
        name={resume.basics.name}
        onToggleTheme={toggleTheme}
        theme={theme}
        currentView={currentView}
        showNotes={showNotes}
        showQuotes={showQuotes}
        onOpenPalette={() => setIsPaletteOpen(true)}
        onGoHome={() => scrollToSection('about')}
        onOpenNotes={() => goTo('notes')}
        onOpenQuotes={() => goTo('quotes')}
      />

      {isPortfolio && <Hero basics={resume.basics} summary={resume.summary} onScrollTo={scrollToSection} />}

      <div className={`max-w-4xl mx-auto px-6 ${isPortfolio ? 'pb-32' : 'pt-10 pb-16'}`}>
        {isPortfolio && (
          <>
            {resume.summary && (
              <motion.div
                id="about"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <About summary={resume.summary} />
              </motion.div>
            )}

            {resume.experience.length > 0 && (
              <motion.div
                id="experience"
                className="mt-20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <Timeline items={resume.experience} title="Experience" />
              </motion.div>
            )}

            {resume.education.length > 0 && (
              <motion.div
                id="education"
                className="mt-20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <Timeline items={resume.education} title="Education" />
              </motion.div>
            )}

            {Object.values(resume.skills).some((values) => values.length > 0) && (
              <motion.div
                id="skills"
                className="mt-20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <Skills skills={resume.skills} />
              </motion.div>
            )}

            {resume.projects.length > 0 && (
              <motion.div
                id="projects"
                className="mt-20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <Projects projects={resume.projects} />
              </motion.div>
            )}

            {resume.certifications.length > 0 && (
              <motion.div
                id="certifications"
                className="mt-20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <Certifications certifications={resume.certifications} />
              </motion.div>
            )}

            {(resume.basics.email || resume.basics.profiles?.github || resume.basics.profiles?.linkedin) && (
              <motion.div
                id="contact"
                className="mt-20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
              >
                <Contact basics={resume.basics} />
              </motion.div>
            )}
          </>
        )}

        {view.kind === 'quotes' && <Quotes quotes={quotes} />}

        {view.kind === 'notes' && !view.slug && (
          <NotesIndex notes={notes} onOpenNote={(slug) => goTo(`notes/${slug}`)} />
        )}

        {view.kind === 'notes' && view.slug && (
          <NotePost note={getNote(view.slug)} onBack={() => goTo('notes')} />
        )}
      </div>

      {isPortfolio && <BottomNav sections={sections} onNavigate={scrollToSection} />}

      <AnimatePresence>
        {isPaletteOpen && (
          <CommandPalette
            items={paletteItems}
            onNavigate={(id) => (isWritingHash(id) ? goTo(id) : scrollToSection(id))}
            onClose={() => setIsPaletteOpen(false)}
          />
        )}
      </AnimatePresence>

      <footer className="text-center py-10 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-zinc-800">
        © {new Date().getFullYear()} {resume.basics.name}.
        <div className="mt-1">Last updated: {resume.meta.lastUpdated}</div>
      </footer>
    </div>
  );
}

export default App;
