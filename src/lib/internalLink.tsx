import { MouseEvent, ReactNode } from 'react';
import { shouldClientNav } from './hashView';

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
