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
import { isWritingHash, parseHash, parseLocation, parsePathname, toHref, writingId } from './lib/hashView';
import { applyDocumentMeta, jsonLdFor, metaForView } from './lib/seo';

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

const readLocation = () => ({
  pathname: window.location.pathname,
  hash: window.location.hash,
});

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getStoredTheme);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [locationState, setLocationState] = useState(readLocation);

  const sectionIds = useMemo(() => sections.map((section) => section.id), []);
  const view = useMemo(
    () => parseLocation(locationState.pathname, locationState.hash),
    [locationState],
  );
  const showNotes = notes.length > 0;
  const showQuotes = quotes.length > 0;
  const homeHref = toHref('', locationState.pathname);
  const notesHref = toHref('notes', locationState.pathname);
  const quotesHref = toHref('quotes', locationState.pathname);

  const paletteItems = useMemo(
    () => [
      ...sections.map((section) => ({ id: section.id, label: section.label })),
      ...(showNotes ? [{ id: 'notes', label: 'Notes' }] : []),
      ...(showQuotes ? [{ id: 'quotes', label: 'Quotes' }] : []),
      ...notes.map((note) => ({ id: `notes/${note.slug}`, label: note.title })),
    ],
    [showNotes, showQuotes],
  );

  const syncLocation = () => setLocationState(readLocation());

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
    const onChange = () => syncLocation();
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);

  useEffect(() => {
    const pathView = parsePathname(locationState.pathname);
    const id = writingId(parseHash(locationState.hash));
    if (!pathView && id) {
      window.history.replaceState({}, '', toHref(id, locationState.pathname));
      syncLocation();
    }
  }, [locationState.hash, locationState.pathname]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const goTo = (id: string) => {
    const href = toHref(id, window.location.pathname);
    if (isWritingHash(id) || view.kind !== 'portfolio') {
      window.history.pushState({}, '', href);
    } else {
      window.history.replaceState({}, '', href);
    }
    syncLocation();
    setIsPaletteOpen(false);
  };

  const goHome = () => {
    window.history.pushState({}, '', homeHref);
    syncLocation();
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
    const note = view.kind === 'notes' && view.slug ? getNote(view.slug) : undefined;
    const meta = metaForView(view, resume, notes, quotes, getNote);
    applyDocumentMeta(meta, jsonLdFor(meta, resume, notes, quotes, note), resume.basics.name);
  }, [view]);

  const currentView = view.kind === 'quotes' ? 'quotes' : view.kind === 'notes' ? 'notes' : 'portfolio';
  const isPortfolio = view.kind === 'portfolio';
  const sectionMotion = {
    initial: { opacity: 0, y: 30 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.5, ease: [0.21, 0.92, 0.25, 1] },
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-zinc-950 dark:text-slate-200 selection:bg-blue-200 dark:selection:bg-blue-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-slate-900 dark:focus:bg-zinc-900 dark:focus:text-white"
      >
        Skip to content
      </a>

      <Header
        name={resume.basics.name}
        onToggleTheme={toggleTheme}
        theme={theme}
        currentView={currentView}
        showNotes={showNotes}
        showQuotes={showQuotes}
        homeHref={homeHref}
        notesHref={notesHref}
        quotesHref={quotesHref}
        onOpenPalette={() => setIsPaletteOpen(true)}
        onGoHome={goHome}
        onOpenNotes={() => goTo('notes')}
        onOpenQuotes={() => goTo('quotes')}
      />

      <main id="main-content">
        {isPortfolio && <Hero basics={resume.basics} summary={resume.summary} onScrollTo={scrollToSection} />}

        <div className={`max-w-4xl mx-auto px-6 ${isPortfolio ? 'pb-32' : 'pt-10 pb-16'}`}>
          {isPortfolio && (
            <>
              {resume.summary && (
                <motion.section
                  id="about"
                  aria-label="About"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.5, ease: [0.21, 0.92, 0.25, 1] }}
                >
                  <About summary={resume.summary} />
                </motion.section>
              )}

              {resume.experience.length > 0 && (
                <motion.section id="experience" aria-label="Experience" className="mt-20" {...sectionMotion}>
                  <Timeline items={resume.experience} title="Experience" />
                </motion.section>
              )}

              {resume.education.length > 0 && (
                <motion.section id="education" aria-label="Education" className="mt-20" {...sectionMotion}>
                  <Timeline items={resume.education} title="Education" />
                </motion.section>
              )}

              {Object.values(resume.skills).some((values) => values.length > 0) && (
                <motion.section id="skills" aria-label="Skills" className="mt-20" {...sectionMotion}>
                  <Skills skills={resume.skills} />
                </motion.section>
              )}

              {resume.projects.length > 0 && (
                <motion.section id="projects" aria-label="Projects" className="mt-20" {...sectionMotion}>
                  <Projects projects={resume.projects} />
                </motion.section>
              )}

              {resume.certifications.length > 0 && (
                <motion.section id="certifications" aria-label="Certifications" className="mt-20" {...sectionMotion}>
                  <Certifications certifications={resume.certifications} />
                </motion.section>
              )}

              {(resume.basics.email || resume.basics.profiles?.github || resume.basics.profiles?.linkedin) && (
                <motion.section id="contact" aria-label="Contact" className="mt-20" {...sectionMotion}>
                  <Contact basics={resume.basics} />
                </motion.section>
              )}
            </>
          )}

          {view.kind === 'quotes' && <Quotes quotes={quotes} />}

          {view.kind === 'notes' && !view.slug && (
            <NotesIndex
              notes={notes}
              hrefForNote={(slug) => toHref(`notes/${slug}`, locationState.pathname)}
              onOpenNote={(slug) => goTo(`notes/${slug}`)}
            />
          )}

          {view.kind === 'notes' && view.slug && (
            <NotePost note={getNote(view.slug)} notesHref={notesHref} onBack={() => goTo('notes')} />
          )}
        </div>
      </main>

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
