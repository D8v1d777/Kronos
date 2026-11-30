import { Button } from './ui/Button';
import { navItems, ctaLabel } from '../data/copy';

export function Header() {
  return (
    <header className="site-header" role="banner">
      <div className="container header-inner">
        <a className="wordmark" href="#top" aria-label="Kronos home">
          KRONOS<span>®</span>
        </a>
        <nav className="header-nav" aria-label="Main navigation">
          {navItems.map(item => (
            <a key={item.id} href={item.href} className="nav-link">{item.label}</a>
          ))}
        </nav>
        <Button variant="premium" size="sm" className="header-cta">
          {ctaLabel}
        </Button>
      </div>
    </header>
  );
}