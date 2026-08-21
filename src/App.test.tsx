import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    class MockIntersectionObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }

    Object.defineProperty(window, 'IntersectionObserver', {
      writable: true,
      configurable: true,
      value: MockIntersectionObserver,
    });

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
    vi.restoreAllMocks();
  });

  it('renders the app even when storage access throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    render(<App />);

    expect(screen.getAllByText('Mohaan Balakrishnan').length).toBeGreaterThan(0);
  });

  it('updates the URL hash when navigating to a section', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /get in touch/i }));

    expect(window.location.hash).toBe('#contact');
  });

  it('exposes crawlable links for notes and quotes', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: /^notes$/i })).toHaveAttribute('href', '/notes');
    expect(screen.getByRole('link', { name: /^quotes$/i })).toHaveAttribute('href', '/quotes');
  });

  it('does not show quotes on the landing page', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /a little about me/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /lines i keep/i })).not.toBeInTheDocument();
    expect(
      screen.queryByText(/a complex system that works is invariably found/i),
    ).not.toBeInTheDocument();
  });

  it('renders every quote on the quotes view', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: /^quotes$/i }));

    expect(window.location.pathname).toBe('/quotes');
    expect(screen.getByRole('heading', { name: /lines i keep/i })).toBeInTheDocument();
    expect(screen.getByText(/a complex system that works is invariably found/i)).toBeInTheDocument();
    expect(screen.getByText(/make it work, make it right, make it fast/i)).toBeInTheDocument();
    expect(screen.getByText(/simplicity is prerequisite for reliability/i)).toBeInTheDocument();
    expect(screen.getByText(/the details are not the details/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /experience/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /section navigation/i })).not.toBeInTheDocument();
  });

  it('opens notes without the resume sections or bottom nav', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: /^notes$/i }));

    expect(window.location.pathname).toBe('/notes');
    expect(screen.getByRole('heading', { name: /^notes$/i })).toBeInTheDocument();
    expect(screen.getByText(/guardrails before speed/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /experience/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /projects/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /section navigation/i })).not.toBeInTheDocument();
  });

  it('opens a note from the index', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: /^notes$/i }));
    fireEvent.click(screen.getByRole('link', { name: /guardrails before speed/i }));

    expect(window.location.pathname).toBe('/notes/guardrails-before-speed');
    expect(screen.getByRole('heading', { name: /guardrails before speed/i })).toBeInTheDocument();
    expect(screen.getByText(/concrete defaults/i)).toBeInTheDocument();
  });

  it('shows a not-found state for an unknown note slug', () => {
    window.history.replaceState({}, '', '/notes/missing-note');

    render(<App />);

    expect(screen.getByText(/could not be found/i)).toBeInTheDocument();
  });

  it('still opens writing views from legacy hash URLs', () => {
    window.history.replaceState({}, '', '/#quotes');

    render(<App />);

    expect(screen.getByRole('heading', { name: /lines i keep/i })).toBeInTheDocument();
  });

  it('returns to the portfolio from the header name', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: /^notes$/i }));
    fireEvent.click(screen.getByRole('link', { name: /back to portfolio/i }));

    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { name: /a little about me/i })).toBeInTheDocument();
  });

  it('lists notes and quotes in the command palette', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /open command palette/i }));

    expect(screen.getByPlaceholderText(/jump to section or note/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /guardrails before speed/i }));

    expect(window.location.pathname).toBe('/notes/guardrails-before-speed');
    expect(screen.getByRole('heading', { name: /guardrails before speed/i })).toBeInTheDocument();
  });

  it('updates the document title for writing views', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('link', { name: /^quotes$/i }));

    expect(document.title).toMatch(/quotes/i);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://mohaanbalakrishnan.dev/quotes',
    );
  });
});
