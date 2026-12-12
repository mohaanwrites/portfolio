import { MouseEvent, ReactNode } from 'react';

function shouldClientNav(event: {
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  button: number;
}): boolean {
  return !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;
}

interface InternalLinkProps {
  href: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
  onNavigate: () => void;
}

export default function InternalLink({ href, className, ariaLabel, children, onNavigate }: InternalLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!shouldClientNav(event)) {
      return;
    }
    event.preventDefault();
    onNavigate();
  };

  return (
    <a href={href} className={className} aria-label={ariaLabel} onClick={handleClick}>
      {children}
    </a>
  );
}
